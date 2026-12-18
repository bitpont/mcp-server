import { spawnSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'

const server = fileURLToPath(new URL('../bitpont-agent-mcp.mjs', import.meta.url))

// Some clients reject alternatives at the root of a tool's input schema.
// Nested alternatives and the original contract from bitpont_getTool are valid.
export function summarize(tools) {
  if (!Array.isArray(tools) || !tools.length) throw Error('Empty tool list')
  const problems = []
  const names = new Set()
  for (const { name, inputSchema } of tools) {
    if (typeof name !== 'string' || !name.trim()) throw Error('Missing tool name')
    if (names.has(name)) problems.push({ name, reason: 'duplicate name' })
    names.add(name)
    if (inputSchema?.type !== 'object') {
      problems.push({ name, reason: 'expected an object schema' })
      continue
    }
    for (const key of ['oneOf', 'anyOf', 'allOf']) {
      if (Object.hasOwn(inputSchema, key)) problems.push({ name, reason: 'root ' + key })
    }
  }
  return { tools: tools.length, bytes: Buffer.byteLength(JSON.stringify(tools)), problems }
}

export function inspect(args = []) {
  const full = args.length === 1 && args[0] === '--full'
  const product = args.length === 2 && args[0] === '--product' && /^[a-z][a-z-]*$/.test(args[1])
  if (args.length && !full && !product) {
    throw Error('Usage: node examples/catalogue-report.mjs [--full | --product ID]')
  }
  // Start the bundled server without network options, keys or wallet configuration.
  const input = [
    { id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25',
      capabilities: {}, clientInfo: { name: 'catalogue-report', version: '1.0.0' } } },
    { method: 'notifications/initialized' },
    { id: 2, method: 'tools/list', params: {} }
  ].map(m => JSON.stringify({ jsonrpc: '2.0', ...m })).join('\n') + '\n'
  const run = spawnSync(process.execPath, [server, ...args], {
    input, encoding: 'utf8', env: { SystemRoot: process.env.SystemRoot },
    maxBuffer: 16 * 1024 * 1024, timeout: 10000
  })
  if (run.error) throw run.error
  if (run.status !== 0) throw Error('Could not start the bundled catalogue. Check the product ID with --help.')
  const replies = run.stdout.trim().split('\n').map(line => JSON.parse(line))
  const version = replies.find(m => m.id === 1)?.result?.serverInfo?.version
  const list = replies.find(m => m.id === 2)?.result
  if (!version || !list) throw Error('Missing initialization or tool list')
  if (list.nextCursor != null) throw Error('Incomplete report. The bundled server returned a paginated list.')
  return { version, catalogue: product ? args[1] : full ? 'full' : 'compact', ...summarize(list.tools) }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const report = inspect(process.argv.slice(2))
    console.log(JSON.stringify(report, null, 2))
    if (report.problems.length) process.exitCode = 1
  } catch (error) {
    console.error(error.message)
    process.exitCode = 2
  }
}
