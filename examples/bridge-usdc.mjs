import { pathToFileURL } from 'node:url'

const endpoint = 'https://www.bitpont.com/api/v1/mcp'
const name = 'bitpont_read_bridge_tokens'
const protocolVersion = '2025-11-25'
const networks = new Map([['evm:42161', 'Arbitrum'], ['evm:5042', 'Arc'], ['evm:9745', 'Plasma']])

async function read(chainId, send) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }
  async function rpc(id, method, params) {
    const response = await send(endpoint, {
      method: 'POST', headers: { ...headers }, redirect: 'error', credentials: 'omit',
      signal: AbortSignal.timeout(20000), body: JSON.stringify({ jsonrpc: '2.0', id, method, params })
    })
    if (!response.ok) throw Error('MCP request failed with HTTP ' + response.status)
    if (id === undefined) return
    const reply = await response.json()
    if (reply.jsonrpc !== '2.0' || reply.id !== id || reply.error || !reply.result || reply.result.isError)
      throw Error('Invalid MCP reply for request ' + id)
    if (method === 'initialize') {
      const session = response.headers.get('Mcp-Session-Id')
      if (session) headers['Mcp-Session-Id'] = session
    }
    return reply.result
  }

  const hello = await rpc(1, 'initialize', {
    protocolVersion, capabilities: {}, clientInfo: { name: 'bridge-usdc', version: '1.0.0' }
  })
  if (hello.protocolVersion !== protocolVersion || !hello.capabilities?.tools)
    throw Error('Expected the Bitpont MCP protocol and tool capabilities')
  headers['MCP-Protocol-Version'] = protocolVersion
  await rpc(undefined, 'notifications/initialized', {})
  const { structuredContent: tool } = await rpc(2, 'tools/call', {
    name: 'bitpont_getTool', arguments: { name }
  })
  if (tool?.name !== name || tool.id !== 'bridge.tokens' || tool.method !== 'GET' ||
      tool.scope !== 'discovery:read' || tool.publicAccess !== true ||
      tool.annotations?.readOnlyHint !== true || tool.annotations.destructiveHint !== false)
    throw Error('Expected a public, read-only bridge token lookup')
  const result = await rpc(3, 'tools/call', {
    name: 'bitpont_callTool', arguments: { name, arguments: { chainId, q: 'USDC' } }
  })
  return result.structuredContent
}

function sample(chainId) {
  const tokens = ['1', '2'].map(hex => ({
    chainId, symbol: 'USDC', address: '0x' + hex.repeat(40), decimals: 6, isNative: false
  }))
  return { resource: 'bridge.tokens', state: 'partial', freshness: 'unknown',
    observedAt: null, data: { isPartial: true, tokens } }
}

export async function lookup(argv = [], send = fetch) {
  const live = argv[0] === '--live'
  const args = live ? argv.slice(1) : argv
  const chainId = args.length ? args[1] : 'evm:42161'
  if (args.length && (args.length !== 2 || args[0] !== '--chain' || !networks.has(chainId)))
    throw Error('Usage: node examples/bridge-usdc.mjs [--live] [--chain evm:42161|evm:5042|evm:9745]')
  const result = live ? await read(chainId, send) : sample(chainId)
  if (result?.resource !== 'bridge.tokens' || !['available', 'partial'].includes(result.state) ||
      !Array.isArray(result.data?.tokens)) throw Error('Bridge token data unavailable')
  const matches = new Map()
  for (const token of result.data.tokens) {
    if (token.symbol !== 'USDC') continue
    const { address, decimals, isNative } = token
    if (token.chainId !== chainId || typeof address !== 'string' || !/^0x[\da-f]{40}$/i.test(address) ||
        !Number.isInteger(decimals) || decimals < 0 || decimals > 255 || typeof isNative !== 'boolean')
      throw Error('Unexpected token identity')
    const key = address.toLowerCase(), previous = matches.get(key)
    if (previous && (previous.decimals !== decimals || previous.isNative !== isNative))
      throw Error('Conflicting token metadata')
    matches.set(key, { address: key, decimals, isNative })
  }
  const slug = chainId === 'evm:42161' ? 'arbitrum' : chainId.replace(':', '-')
  return { source: live ? endpoint : 'synthetic', network: networks.get(chainId), chainId, symbol: 'USDC',
    networkUrl: live ? 'https://www.bitpont.com/bridge/networks/' + slug + '/' : null,
    state: result.state, partial: result.state === 'partial' || result.data.isPartial === true,
    freshness: result.freshness ?? 'unknown', observedAt: result.observedAt ?? null,
    matches: [...matches.values()] }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    console.log(JSON.stringify(await lookup(process.argv.slice(2)), null, 2))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
