import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lookup } from '../examples/bridge-usdc.mjs'

const name = 'bitpont_read_bridge_tokens'
const row = { chainId: 'evm:42161', symbol: 'USDC', address: '0x' + 'a'.repeat(40),
  decimals: 6, isNative: false }
function fixture({ override = {}, tokens = [row] } = {}) {
  const calls = []
  async function send(url, options) {
    assert.equal(url, 'https://www.bitpont.com/api/v1/mcp')
    assert.equal(options.method, 'POST')
    assert.equal(options.redirect, 'error')
    assert.equal(options.credentials, 'omit')
    assert.ok(!new Headers(options.headers).has('authorization'))
    const message = JSON.parse(options.body)
    calls.push(message)
    const reply = (result, headers) => Response.json({ jsonrpc: '2.0', id: message.id, result }, { headers })
    if (message.id === 1) return reply({ protocolVersion: '2025-11-25', capabilities: { tools: {} } },
      { 'Mcp-Session-Id': 'example' })
    assert.equal(options.headers['Mcp-Session-Id'], 'example')
    assert.equal(options.headers['MCP-Protocol-Version'], '2025-11-25')
    if (message.method === 'notifications/initialized') {
      assert.ok(!('id' in message))
      return new Response(null, { status: 202 })
    }
    if (message.id === 2) return reply({ structuredContent: { name, id: 'bridge.tokens',
      method: 'GET', scope: 'discovery:read', publicAccess: true,
      annotations: { readOnlyHint: true, destructiveHint: false }, ...override } })
    return reply({ structuredContent: { resource: 'bridge.tokens', state: 'partial',
      freshness: 'unknown', observedAt: null, data: { isPartial: true, tokens } } })
  }
  return { calls, send }
}

test('offline by default and rejects unknown options before connecting', async () => {
  const { calls, send } = fixture()
  const sample = await lookup([], send)
  assert.equal(sample.source, 'synthetic')
  assert.equal(sample.networkUrl, null)
  for (const args of [['--chain', 'evm:1'], ['--live'], ['--url', 'https://example.test'], ['--wallet']])
    await assert.rejects(lookup(['--live', ...args], send), /Usage/)
  assert.equal(calls.length, 0)
})

test('one reviewed read per invocation keeps distinct exact matches and partial coverage', async () => {
  for (const chainId of ['evm:42161', 'evm:5042', 'evm:9745']) {
    const first = { ...row, chainId }
    const { send, calls } = fixture({ tokens: [first, { ...first, symbol: 'USDC.e' },
      { ...first, address: '0x' + 'A'.repeat(40) }, { ...first, address: '0x' + 'b'.repeat(40) }] })
    const answer = await lookup(chainId === row.chainId ? ['--live'] : ['--live', '--chain', chainId], send)
    assert.deepEqual(calls.map(c => c.method), ['initialize', 'notifications/initialized', 'tools/call', 'tools/call'])
    assert.deepEqual(calls[2].params, { name: 'bitpont_getTool', arguments: { name } })
    assert.deepEqual(calls[3].params, { name: 'bitpont_callTool', arguments: { name, arguments: { chainId, q: 'USDC' } } })
    assert.deepEqual(answer.matches.map(t => t.address), [row.address, '0x' + 'b'.repeat(40)])
    assert.equal(answer.chainId, chainId)
    const slug = {'evm:42161':'arbitrum', 'evm:5042':'evm-5042', 'evm:9745':'evm-9745'}[chainId]
    assert.equal(answer.networkUrl, 'https://www.bitpont.com/bridge/networks/' + slug + '/')
    assert.equal(answer.partial, true)
    assert.equal(answer.freshness, 'unknown')
    assert.equal(answer.observedAt, null)
  }
})

test('changed identity or permissions prevent dispatch', async () => {
  for (const override of [{ name: 'other' }, { id: 'other' }, { method: 'POST' },
    { scope: 'quotes:read' }, { publicAccess: false }, { annotations: { readOnlyHint: false } }]) {
    const { send, calls } = fixture({ override })
    await assert.rejects(lookup(['--live'], send), /read-only/)
    assert.equal(calls.length, 3)
  }
})

test('rejects mismatched networks and conflicting precision', async () => {
  await assert.rejects(lookup(['--live', '--chain', 'evm:5042'], fixture().send), /identity/)
  const conflict = fixture({ tokens: [row, { ...row, decimals: 18 }] })
  await assert.rejects(lookup(['--live'], conflict.send), /Conflicting/)
})

test('stops on HTTP errors without retrying', async () => {
  let count = 0
  await assert.rejects(lookup(['--live'], async () => {
    count++
    return new Response(null, { status: 429 })
  }), /429/)
  assert.equal(count, 1)
})
