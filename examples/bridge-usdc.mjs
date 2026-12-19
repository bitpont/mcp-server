import { pathToFileURL } from 'node:url'

const endpoint = 'https://www.bitpont.com/api/v1/mcp'
const tokensTool = { name: 'bitpont_read_bridge_tokens', id: 'bridge.tokens', method: 'GET' }
const routeTool = { name: 'bitpont_bridgeRouteSearch', id: 'bridgeRouteSearch', method: 'POST' }
const routeApi = 'https://www.bitpont.com/api/v1/agent/research/bridge-routes'
const protocolVersion = '2025-11-25'
// Bitpont identifiers for bridge discovery. A catalogue entry cannot establish route availability.
const networks = new Map([
  ['evm:42161', 'Arbitrum'],
  ['evm:5042', 'Arc'],
  ['evm:81224', 'Codex'],
  ['evm:97477', 'Doma'],
  ['evm:99901', 'Elysium'],
  ['evm:685689', 'Gensyn'],
  ['evm:999', 'HyperEVM'],
  ['evm:169', 'Manta Pacific'],
  ['evm:5000', 'Mantle'],
  ['evm:1088', 'Metis'],
  ['evm:34443', 'Mode'],
  ['evm:42018', 'Mythos'],
  ['evm:9745', 'Plasma'],
  ['evm:534352', 'Scroll'],
  ['evm:5031', 'Somnia'],
  ['evm:1868', 'Soneium'],
  ['evm:480', 'World Chain'],
  ['evm:196', 'X Layer'],
  ['evm:7777777', 'Zora']
])

// Mainnet ERC-20 addresses from Circle. A matching ticker or provider flag is insufficient.
// https://developers.circle.com/stablecoins/usdc-contract-addresses
const circleContracts = new Map([
  ['evm:42161', '0xaf88d065e77c8cc2239327c5edb3a432268e5831'], // Arbitrum
  ['evm:5042', '0x3600000000000000000000000000000000000000'], // Arc
  ['evm:81224', '0xd996633a415985dbd7d6d12f4a4343e31f5037cf'], // Codex
  ['evm:999', '0xb88339cb7199b77e23db6e890353e22632ba630f'], // HyperEVM
  ['evm:9745', '0x2d661c89d812261039af9764eceaaee884f5f67f'], // Plasma
  ['evm:480', '0x79a02482a880bce3f13e09da970dc34db4cd24d1'], // World Chain
  ['evm:196', '0xb6ceceab302e2e4948951ee7843fc24e92933061'], // X Layer
])

function compareCircleContract(chainId, tokens) {
  const address = circleContracts.get(chainId)
  if (!address) return null
  const rows = tokens.filter(t => typeof t.address === 'string' && t.address.toLowerCase() === address)
  // Every row at the address must agree. On Arc the gas balance has a separate 18-decimal representation.
  const agrees = rows.every(t => t.symbol === 'USDC' && t.decimals === 6 && t.isNative === false)
  return {
    address,
    checkedOn: '2026-12-19',
    source: 'https://developers.circle.com/stablecoins/usdc-contract-addresses',
    status: !rows.length ? 'not-returned' : agrees ? 'matched' : 'metadata-mismatch'
  }
}

function networkSlug(chainId) {
  return chainId === 'evm:42161' ? 'arbitrum' : chainId.replace(':', '-')
}

function destinations(chainId) {
  const slug = networkSlug(chainId)
  const query = new URLSearchParams({ chainId, q: 'USDC' })
  return {
    apiUrl: 'https://www.bitpont.com/api/v1/read/bridge.tokens?' + query,
    networkUrl: 'https://www.bitpont.com/bridge/networks/' + slug + '/'
  }
}

async function readApi(url, send, body) {
  const response = await send(url, {
    ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      : { method: 'GET' }),
    redirect: 'error', credentials: 'omit', signal: AbortSignal.timeout(20000)
  })
  if (!response.ok) throw Error('API request failed with HTTP ' + response.status)
  return response.json()
}

async function read(expected, inputs, send) {
  const { name } = expected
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
  if (tool?.name !== name || tool.id !== expected.id || tool.method !== expected.method ||
      tool.scope !== 'discovery:read' || tool.publicAccess !== true ||
      tool.annotations?.readOnlyHint !== true || tool.annotations.destructiveHint !== false)
    throw Error('Expected a public, read-only bridge lookup')
  const result = await rpc(3, 'tools/call', {
    name: 'bitpont_callTool', arguments: { name, arguments: inputs }
  })
  return result.structuredContent
}

function matchesContract(token, chainId) {
  return token?.chainId === chainId && token.symbol === 'USDC' && token.decimals === 6 &&
    typeof token.address === 'string' && token.address.toLowerCase() === circleContracts.get(chainId)
}

async function route(sourceNetwork, destinationNetwork, api, send) {
  const from = circleContracts.get(sourceNetwork), to = circleContracts.get(destinationNetwork)
  if (!from || !to || sourceNetwork === destinationNetwork)
    throw Error('Choose two different networks with reviewed USDC contracts')
  const inputs = { sourceNetwork, destinationNetwork, from, to, limit: 2 }
  const result = api ? await readApi(routeApi, send, inputs) : await read(routeTool, inputs, send)
  const data = result?.data
  if (result?.resource !== 'agent.bridgeRouteSearch' || result.state !== 'available' ||
      data?.isPartial === true || !Array.isArray(data?.items) || data.nextOffset !== null ||
      data.total !== data.items.length || data.total > 1)
    throw Error('Incomplete or ambiguous bridge route response')

  const output = {
    source: api ? routeApi : endpoint, sourceNetwork, destinationNetwork, from, to,
    freshness: result.freshness ?? 'unknown', observedAt: result.observedAt ?? null
  }
  if (!data.total) return { ...output, status: 'not-returned', routeUrl: null }
  const item = data.items[0]
  // Only link the exact Bitpont path for these two networks, in this direction.
  const path = '/bridge/' + networkSlug(sourceNetwork) + '/usdc/' + networkSlug(destinationNetwork) + '/usdc/'
  if (!matchesContract(item?.from, sourceNetwork) || !matchesContract(item?.to, destinationNetwork) ||
      item.path !== path) throw Error('Unexpected route identity or path')
  return { ...output, status: 'listed', routeUrl: 'https://www.bitpont.com' + path }
}

function sample(chainId) {
  const tokens = ['1', '2'].map(hex => ({
    chainId, symbol: 'USDC', address: '0x' + hex.repeat(40), decimals: 6, isNative: false
  }))
  return { resource: 'bridge.tokens', state: 'partial', freshness: 'unknown',
    observedAt: null, data: { isPartial: true, tokens } }
}

export async function lookup(argv = [], send = fetch) {
  if (argv.length === 1 && argv[0] === '--list') {
    return [...networks].map(([chainId, network]) => ({ chainId, network, ...destinations(chainId) }))
  }
  const live = argv[0] === '--live'
  const api = live && argv[1] === '--api'
  const args = live ? argv.slice(api ? 2 : 1) : argv
  if (live && args.length === 3 && args[0] === '--route')
    return route(args[1], args[2], api, send)
  const chainId = args.length ? args[1] : 'evm:42161'
  if (args.length && (args.length !== 2 || args[0] !== '--chain' || !networks.has(chainId)))
    throw Error('Usage: node examples/bridge-usdc.mjs --list | [--live [--api]] [--chain evm:ID] | --live [--api] --route evm:FROM evm:TO')
  const links = live ? destinations(chainId) : { networkUrl: null, apiUrl: null }
  let result
  if (!live) result = sample(chainId)
  else if (api) result = await readApi(links.apiUrl, send)
  else result = await read(tokensTool, { chainId, q: 'USDC' }, send)
  if (result?.resource !== 'bridge.tokens' || !['available', 'partial'].includes(result.state) ||
      !Array.isArray(result.data?.tokens)) throw Error('Bridge token data unavailable')
  const matches = new Map()
  const otherSymbols = new Set()
  for (const token of result.data.tokens) {
    if (token?.chainId !== chainId || typeof token.symbol !== 'string')
      throw Error('Unexpected token identity')
    if (token.symbol !== 'USDC') {
      // Show variants without suggesting that they are interchangeable with USDC.
      if (/^[A-Za-z0-9._-]{1,32}$/.test(token.symbol) && /usdc/i.test(token.symbol))
        otherSymbols.add(token.symbol)
      continue
    }
    const { address, decimals, isNative } = token
    if (typeof address !== 'string' || !/^0x[\da-f]{40}$/i.test(address) ||
        !Number.isInteger(decimals) || decimals < 0 || decimals > 255 || typeof isNative !== 'boolean')
      throw Error('Unexpected token identity')
    const key = address.toLowerCase(), previous = matches.get(key)
    if (previous && (previous.decimals !== decimals || previous.isNative !== isNative))
      throw Error('Conflicting token metadata')
    matches.set(key, { address: key, decimals, isNative })
  }
  const source = api ? links.apiUrl : live ? endpoint : 'synthetic'
  return { source, network: networks.get(chainId), chainId, symbol: 'USDC', ...links,
    circleReference: live ? compareCircleContract(chainId, result.data.tokens) : null,
    otherSymbols: [...otherSymbols].sort(),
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
