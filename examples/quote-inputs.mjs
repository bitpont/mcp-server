import { spawnSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'

const server = fileURLToPath(new URL('../bitpont-agent-mcp.mjs', import.meta.url))
const evm = [
  'ethereum', 'base', 'arbitrum', 'optimism', 'polygon', 'bnb', 'avalanche', 'etherlink',
  'megaeth', 'robinhood', 'hyperevm', 'monad', 'linea', 'sonic', 'unichain', 'berachain',
  'sei', 'plasma', 'cronos', 'arc'
]
const swaps = new Map(evm.map(slug => [slug, 'quote' + slug[0].toUpperCase() + slug.slice(1) + 'Swap']))
for (const [slug, tool] of Object.entries({
  solana: 'solQuote', sui: 'suiQuote', tron: 'tronQuote', aptos: 'aptosQuote',
  eclipse: 'eclipseQuote', 'sonic-svm': 'sonicSvmQuote'
})) swaps.set(slug, tool)
const tools = new Map([...swaps, ['adapter', 'swapNetworkQuote'], ['bridge', 'bridgeQuote'],
  ['tokens', 'read_bridge_tokens'], ['routes', 'bridgeRouteSearch']])

// Only bitpont_getTool is called. No quote arguments or client credentials are accepted.
export function inspectInputs(selectors) {
  const keys = selectors.length === 1 && selectors[0] === '--swaps' ? [...swaps.keys()] : selectors
  if (!keys.length || keys.some(k => !tools.has(k)) || new Set(keys).size !== keys.length)
    throw Error('Use --swaps or distinct names from: ' + [...tools.keys()].join(', '))
  const names = keys.map(k => 'bitpont_' + tools.get(k))
  const messages = [
    { id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25',
      capabilities: {}, clientInfo: { name: 'quote-inputs', version: '1.0.0' } } },
    { method: 'notifications/initialized' },
    ...names.map((name, i) => ({ id: i + 2, method: 'tools/call',
      params: { name: 'bitpont_getTool', arguments: { name } } }))
  ]
  const input = messages.map(m => JSON.stringify({ jsonrpc: '2.0', ...m })).join('\n') + '\n'
  const run = spawnSync(process.execPath, ['--permission', '--allow-fs-read=' + server, server], {
    input, encoding: 'utf8', env: { SystemRoot: process.env.SystemRoot }, timeout: 10000
  })
  if (run.error) throw run.error
  if (run.status !== 0) throw Error('Bundled server failed during discovery')
  const replies = new Map()
  for (const line of run.stdout.trim().split('\n')) {
    const { id, result, error } = JSON.parse(line)
    if (error || result?.isError || !result || replies.has(id)) throw Error('Invalid reply for request ' + id)
    replies.set(id, result)
  }
  const version = replies.get(1)?.serverInfo?.version
  if (!version || replies.size !== names.length + 1) throw Error('Incomplete discovery')
  const inputs = names.map((name, i) => {
    const tool = replies.get(i + 2)?.structuredContent
    if (tool?.name !== name || tool.inputSchema?.type !== 'object' || !tool.inputSchema.properties)
      throw Error('Missing input schema for ' + name)
    const { properties, required = [] } = tool.inputSchema
    return { selector: keys[i], name, scope: tool.scope, description: tool.description,
      required, optional: Object.keys(properties).filter(key => !required.includes(key)),
      amount: properties.amount?.description }
  })
  return { version, inputs }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    console.log(JSON.stringify(inspectInputs(process.argv.slice(2)), null, 2))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
