import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { PassThrough } from 'node:stream'
import { serve } from '../bitpont-agent-mcp.mjs'
import { discover } from '../examples/inspect.mjs'
import pkg from '../package.json' with { type: 'json' }

test('offline stdio discovery returns the bridge quote contract', () => {
  const r = discover()
  assert.equal(r.version, pkg.version)
  assert.deepEqual(r.catalogue,['bitpont_searchTools','bitpont_getTool','bitpont_callTool'])
  assert.equal(r.tool,'bitpont_bridgeQuote')
  assert.equal(r.scope,'quotes:read')
  assert.equal(r.publicAccess,true)
  assert.ok(['sourceChain','destinationChain'].every(k => r.required.includes(k)))
})
test('unrecognized CLI flags fail before serving', () => {
  const r = spawnSync(process.execPath, ['bitpont-agent-mcp.mjs','--invalid'],{encoding:'utf8',timeout:4000})
  assert.equal(r.status,2)
  assert.match(r.stderr,/Invalid options/)
})
test('reports the bundled revision', () => {
  const r = spawnSync(process.execPath, ['bitpont-agent-mcp.mjs','--version'],{encoding:'utf8',timeout:4000})
  assert.equal(r.stdout.trim(),pkg.version)
})
function session(t) {
  const input = new PassThrough(), output = new PassThrough(), calls = []
  serve(input,output,{agent(...args){calls.push(args)}, read(...args){calls.push(args)}})
  t.after(() => { input.end(); output.end() })
  function send(line) {
    return new Promise(resolve => {
      output.once('data', data => resolve(JSON.parse(data.toString())))
      input.write(line+'\n')
    })
  }
  function rpc(id, method, params) {return send(JSON.stringify({jsonrpc:'2.0',id,method,params}))}
  const ready = () => input.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n')
  return {send,rpc,calls,ready}
}
test('recover from malformed JSON and retain request identifiers', {timeout:3000}, async t => {
  const {send,rpc,calls} = session(t)
  assert.equal((await send('{oops')).error.code,-32700)
  const reply=await rpc('start','initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'test',version:'1'}})
  assert.equal(reply.id,'start')
  assert.equal(reply.result.protocolVersion,'2025-11-25')
  assert.deepEqual(calls,[])
})
test('unknown tools and missing required arguments never reach the client', {timeout:3000}, async t => {
  const {rpc,calls,ready} = session(t)
  await rpc(1,'initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'test',version:'1'}})
  ready()
  for(const name of ['bitpont_missing','bitpont_bridgeQuote']){
    const reply=await rpc(2,'tools/call',{name,arguments:{}})
    assert.equal(reply.error.code,-32602)
  }
  assert.deepEqual(calls,[])
})
