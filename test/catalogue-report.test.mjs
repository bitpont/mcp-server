import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { inspect, summarize } from '../examples/catalogue-report.mjs'

test('compact, bridge and full listings expose distinct names and object inputs', () => {
  const compact = inspect()
  const bridge = inspect(['--product', 'bridge'])
  const full = inspect(['--full'])
  assert.equal(compact.tools, 3)
  assert.equal(bridge.catalogue, 'bridge')
  assert.ok(compact.tools < bridge.tools && bridge.tools < full.tools)
  assert.ok(compact.bytes < bridge.bytes && bridge.bytes < full.bytes)
  for (const result of [compact, bridge, full]) {
    assert.equal(result.version, compact.version)
    assert.deepEqual(result.problems, [])
  }
})

test('the list check reports root alternatives and accepts nested ones', () => {
  for (const key of ['oneOf', 'anyOf', 'allOf']) {
    const alternatives = { [key]: [{ type: 'string' }, { type: 'integer' }] }
    const valid = { type: 'object', properties: { value: alternatives } }
    const list = [{ name: 'nested', inputSchema: valid },
      { name: 'root', inputSchema: { type: 'object', ...alternatives } }]
    assert.deepEqual(summarize(list).problems, [{ name: 'root', reason: 'root ' + key }])
  }
})

test('rejects missing data and reports duplicate names and non-object schemas', () => {
  assert.throws(() => summarize([]), /Empty/)
  assert.throws(() => summarize([{}]), /Missing tool name/)
  const tools = [{ name: 'price', inputSchema: { type: 'object' } }, { name: 'price' }]
  assert.deepEqual(summarize(tools).problems.map(p => p.reason),
    ['duplicate name', 'expected an object schema'])
})

test('the offline example refuses live mode, wallet flags and unknown products', () => {
  for (const args of [['--wallet'], ['--live'], ['--product', '--live'], ['--full', '--wallet']]) {
    assert.throws(() => inspect(args), /Usage/)
  }
  assert.throws(() => inspect(['--product', 'no-such-product']), /product ID/)
})

test('compact discovery retains the original execution ticket alternatives', () => {
  const request = [
    { id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25',
      capabilities: {}, clientInfo: { name: 'schema-check', version: '1' } } },
    { method: 'notifications/initialized' },
    { id: 2, method: 'tools/call',
      params: { name: 'bitpont_getTool', arguments: { name: 'bitpont_executionNext' } } }
  ]
  const run = spawnSync(process.execPath, ['bitpont-agent-mcp.mjs'], {
    input: request.map(m => JSON.stringify({ jsonrpc: '2.0', ...m })).join('\n') + '\n',
    encoding: 'utf8', env: { SystemRoot: process.env.SystemRoot }, timeout: 5000
  })
  assert.equal(run.status, 0)
  const replies = run.stdout.trim().split('\n').map(line => JSON.parse(line))
  const tool = replies.find(m => m.id === 2).result.structuredContent
  assert.equal(tool.name, 'bitpont_executionNext')
  assert.deepEqual(tool.inputSchema.oneOf.map(branch => branch.required).flat().sort(),
    ['executionId', 'requestId'])
})
