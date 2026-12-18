import { spawnSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'

const server = fileURLToPath(new URL('../bitpont-agent-mcp.mjs', import.meta.url))

// This demonstration only sends initialization and catalogue requests.
export function discover() {
  const request = (id, method, params) => ({jsonrpc:'2.0', id, method, params})
  const messages = [
    request(1, 'initialize', { protocolVersion:'2025-11-25', capabilities:{},
      clientInfo:{name:'bitpont-inspect',version:'1.0.0'} }),
    request(undefined, 'notifications/initialized', {}),
    request(2, 'tools/list', {}),
    request(3, 'tools/call', {name:'bitpont_searchTools', arguments:{query:'bridgeQuote'}}),
    request(4, 'tools/call', {name:'bitpont_getTool', arguments:{name:'bitpont_bridgeQuote'}})
  ]
  const processResult = spawnSync(process.execPath, [server], {
    input: messages.map(m => JSON.stringify(m)).join('\n') + '\n',
    encoding: 'utf8', timeout: 10000, env: {SystemRoot:process.env.SystemRoot}
  })
  if (processResult.error) throw processResult.error
  if (processResult.status !== 0) throw new Error('Local server exited before discovery')
  const results = new Map()
  for (const line of processResult.stdout.trim().split('\n')) {
    const {id, result, error} = JSON.parse(line)
    if (error || result?.isError || !result) throw new Error('Discovery failed for request ' + id)
    results.set(id, result)
  }
  const matches = results.get(3).structuredContent.tools
  const schema = results.get(4).structuredContent
  if (!matches.some(t => t.name === 'bitpont_bridgeQuote') || schema.name !== 'bitpont_bridgeQuote')
    throw new Error('Exact bridge quote tool missing')
  return {
    version:results.get(1).serverInfo.version,
    catalogue:results.get(2).tools.map(t => t.name),
    tool:schema.name, scope:schema.scope, publicAccess:schema.publicAccess,
    required:schema.inputSchema.required
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(discover(), null, 2))
