import { pathToFileURL } from 'node:url'

const endpoint = 'https://www.bitpont.com/api/v1/mcp'
const name = 'bitpont_read_aave_reserve'
// Mainnet USDC addresses from https://developers.circle.com/stablecoins/usdc-contract-addresses
const reserves = [
  ['base', 8453, '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913'],
  ['ethereum', 1, '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48']
]

function formatReserve(snapshot, [network, chainId, asset]) {
  const d = snapshot.data
  if (snapshot.resource !== 'aave.reserve' || snapshot.state !== 'available' ||
      snapshot.freshness !== 'observed' || !Number.isSafeInteger(snapshot.observedAt) ||
      snapshot.observedAt <= 0 || snapshot.observedAt > 8640000000000000) {
    throw new Error('Missing or unavailable observation for ' + network)
  }
  if (d?.slug !== network || d.chainId !== chainId || d.symbol !== 'USDC' ||
      typeof d.asset !== 'string' || d.asset.toLowerCase() !== asset || d.decimals !== 6) {
    throw new Error('Unexpected USDC identity on ' + network)
  }
  if (typeof d.liquidity !== 'string' || !/^(0|[1-9][0-9]{0,77})$/.test(d.liquidity) ||
      ![d.active, d.frozen, d.paused].every(flag => typeof flag === 'boolean')) {
    throw new Error('Invalid reserve fields on ' + network)
  }
  // Never convert a raw token balance to a JavaScript Number.
  const digits = d.liquidity.padStart(7, '0')
  return {
    network, chainId, asset, liquidityUSDC: digits.slice(0, -6) + '.' + digits.slice(-6),
    active: d.active, frozen: d.frozen, paused: d.paused,
    observedAt: new Date(snapshot.observedAt).toISOString(),
    market: 'https://www.bitpont.com/earn/' + network + '/aave/usdc/'
  }
}

// Accept an existing AI SDK client so an application can reuse its connection.
export async function inspectReserves(client) {
  async function call(tool, args) {
    const result = await client.callTool({ name: tool, arguments: args, options: { timeout: 20000 } })
    if (result?.isError || !result?.structuredContent) throw new Error('MCP lookup failed for ' + tool)
    return result.structuredContent
  }

  const meta = await call('bitpont_getTool', { name })
  if (meta.name !== name || meta.id !== 'aave.reserve' || meta.method !== 'GET' ||
      meta.publicAccess !== true || meta.scope !== 'discovery:read' ||
      meta.annotations?.readOnlyHint !== true || meta.annotations.destructiveHint !== false) {
    throw new Error('Expected the public read-only Aave reserve tool')
  }
  const rows = []
  for (const reserve of reserves) {
    const snapshot = await call('bitpont_callTool', { name, arguments: { network: reserve[0] } })
    rows.push(formatReserve(snapshot, reserve))
  }
  return rows
}

async function main() {
  if (process.argv.length !== 3 || process.argv[2] !== '--live') {
    throw new Error('Usage: node aave-usdc.mjs --live')
  }
  const { createMCPClient } = await import('@ai-sdk/mcp')
  const client = await createMCPClient({
    clientName: 'bitpont-aave-example',
    transport: { type: 'http', url: endpoint, redirect: 'error' },
    protocolVersionDiscovery: false, // Start with MCP initialize.
    initializationOptions: { timeout: 20000 },
    maxRetries: 0
  })
  try {
    console.log(JSON.stringify(await inspectReserves(client), null, 2))
  } finally {
    await client.close()
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
}
