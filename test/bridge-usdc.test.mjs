import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lookup } from '../examples/bridge-usdc.mjs'

const name = 'bitpont_read_bridge_tokens'
const row = { chainId: 'evm:42161', symbol: 'USDC', address: '0x' + 'a'.repeat(40),
  decimals: 6, isNative: false }
function fixture({ override = {}, tokens = [row], routeResult } = {}) {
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
    return reply({ structuredContent: routeResult ?? { resource: 'bridge.tokens', state: 'partial',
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

test('network list is offline, has unique IDs and uses direct Bitpont links', async () => {
  const { send, calls } = fixture()
  const entries = await lookup(['--list'], send)
  assert.equal(calls.length, 0)
  assert.equal(entries.length, 19)
  for (const key of ['network', 'chainId', 'apiUrl', 'networkUrl'])
    assert.equal(new Set(entries.map(n => n[key])).size, entries.length)
  for (const { chainId, networkUrl, apiUrl } of entries) {
    const url = new URL(apiUrl)
    assert.equal(url.origin + url.pathname, 'https://www.bitpont.com/api/v1/read/bridge.tokens')
    assert.deepEqual([...url.searchParams], [['chainId', chainId], ['q', 'USDC']])
    const slug = chainId === 'evm:42161' ? 'arbitrum' : chainId.replace(':', '-')
    assert.equal(networkUrl, 'https://www.bitpont.com/bridge/networks/' + slug + '/')
  }
})

test('one API request and one MCP lookup give the same matches on each listed network', async () => {
  for (const { chainId, apiUrl } of await lookup(['--list'])) {
    const tokens = [{ ...row, chainId }, { ...row, chainId, symbol: 'USDC.e' }]
    const mcp = await lookup(['--live', '--chain', chainId], fixture({ tokens }).send)
    let count = 0
    const api = await lookup(['--live', '--api', '--chain', chainId], async (url, opts) => {
      count++
      assert.equal(url, apiUrl)
      assert.equal(opts.method, 'GET')
      assert.equal(opts.credentials, 'omit')
      assert.equal(opts.redirect, 'error')
      assert.ok(!opts.body && !opts.headers)
      return Response.json({ resource: 'bridge.tokens', state: 'partial', data: { tokens } })
    })
    assert.equal(count, 1)
    assert.deepEqual(api, { ...mcp, source: apiUrl })
    assert.deepEqual(api.otherSymbols, ['USDC.e'])
    assert.equal(api.matches.length, 1)
  }
})

test('partial results never turn alternate symbols or missing data into a USDC match', async () => {
  for (const symbols of [[], ['USDC.e', 'USDC.e', 'm.USDC', 'not related', 'usdc']]) {
    const tokens = symbols.map(symbol => ({ ...row, symbol }))
    const result = await lookup(['--live'], fixture({ tokens }).send)
    assert.deepEqual(result.matches, [])
    assert.deepEqual(result.otherSymbols, symbols.length ? ['USDC.e', 'm.USDC', 'usdc'] : [])
    assert.equal(result.partial, true)
  }
})

test('API access requires explicit opt-in and stops on failures or mixed networks', async () => {
  const { send, calls } = fixture()
  for (const args of [['--api'], ['--live', '--api', '--chain', 'evm:2741'],
    ['--live', '--api', '--chain', 'evm:48900'], ['--live', '--api', '--list'],
    ['--live', '--api', '--chain', 'evm:999&extra=1']])
    await assert.rejects(lookup(args, send), /Usage/)
  assert.equal(calls.length, 0)
  const args = ['--live', '--api']
  let count = 0
  await assert.rejects(lookup(args, async () => {
    count++
    return new Response(null, { status: 429 })
  }), /429/)
  assert.equal(count, 1)
  await assert.rejects(lookup(args, async () => Response.json({
    resource: 'bridge.tokens', state: 'available',
    data: { tokens: [{ ...row, symbol: 'USDC.e', chainId: 'evm:5042' }] }
  })), /identity/)
  await assert.rejects(lookup(args, async () => Response.json({ state: 'unavailable' })), /unavailable/)
})

test('matches only the documented Arc ERC-20 interface among identical symbols', async () => {
  const chainId = 'evm:5042'
  const contract = { ...row, chainId, address: '0x3600000000000000000000000000000000000000' }
  const gas = { ...row, chainId, address: '0x' + '0'.repeat(40), decimals: 18, isNative: true }
  const other = { ...row, chainId, isVerified: true }
  const run = tokens => lookup(['--live', '--chain', chainId], fixture({ tokens }).send)
  const result = await run([other, gas, contract])
  assert.equal(result.matches.length, 3)
  assert.equal(result.circleReference.address, contract.address)
  assert.equal(result.circleReference.status, 'matched')
  assert.equal(result.partial, true)
  assert.equal((await run([gas, other])).circleReference.status, 'not-returned')
  for (const change of [{ symbol: 'USDC.e' }, { decimals: 18 }, { isNative: true }]) {
    const mismatch = await run([{ ...contract, ...change }])
    assert.equal(mismatch.circleReference.status, 'metadata-mismatch')
  }
  const conflict = await run([contract, { ...contract, symbol: 'OTHER' }])
  assert.equal(conflict.circleReference.status, 'metadata-mismatch')
})

test('normalizes address case, binds each reference to its chain and skips unreviewed networks', async () => {
  const arb = { ...row, address: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831' }
  const inspect = chainId => lookup(['--live', '--chain', chainId], fixture({ tokens: [{ ...arb, chainId }] }).send)
  assert.equal((await inspect('evm:42161')).circleReference.status, 'matched')
  assert.equal((await inspect('evm:196')).circleReference.status, 'not-returned')
  assert.equal((await inspect('evm:97477')).circleReference, null)
  assert.equal((await lookup()).circleReference, null)
})

const routeArgs = ['--route', 'evm:42161', 'evm:480']
const arb = { chainId: 'evm:42161', symbol: 'USDC', decimals: 6,
  address: '0xaf88d065e77c8cc2239327c5edb3a432268e5831' }
const world = { ...arb, chainId: 'evm:480', address: '0x79a02482a880bce3f13e09da970dc34db4cd24d1' }
const path = '/bridge/arbitrum/usdc/evm-480/usdc/'
const item = { from: arb, to: world, path }
const routeData = { total: 1, items: [item], nextOffset: null }
const routeResult = { resource: 'agent.bridgeRouteSearch', state: 'available', data: routeData }
const routeMetadata = { name: 'bitpont_bridgeRouteSearch', id: 'bridgeRouteSearch', method: 'POST' }
const inputs = { sourceNetwork: arb.chainId, destinationNetwork: world.chainId,
  from: arb.address, to: world.address, limit: 2 }

test('route lookup checks permissions and asks for the same two contracts over MCP and HTTP', async () => {
  const { calls, send } = fixture({ override: routeMetadata, routeResult })
  const mcp = await lookup(['--live', ...routeArgs], send)
  assert.equal(calls.length, 4)
  assert.deepEqual(calls[2].params, { name: 'bitpont_getTool', arguments: { name: routeMetadata.name } })
  assert.deepEqual(calls[3].params, { name: 'bitpont_callTool',
    arguments: { name: routeMetadata.name, arguments: inputs } })
  assert.equal(mcp.source, 'https://www.bitpont.com/api/v1/mcp')
  assert.equal(mcp.status, 'listed')
  assert.equal(mcp.routeUrl, 'https://www.bitpont.com' + path)
  assert.equal(mcp.freshness, 'unknown')
  const endpoint = 'https://www.bitpont.com/api/v1/agent/research/bridge-routes'
  let requests = 0
  const http = await lookup(['--live', '--api', ...routeArgs], async (url, opts) => {
    requests++
    assert.equal(url, endpoint)
    assert.equal(opts.method, 'POST')
    assert.equal(opts.credentials, 'omit')
    assert.equal(opts.redirect, 'error')
    assert.deepEqual(opts.headers, { 'Content-Type': 'application/json' })
    assert.deepEqual(JSON.parse(opts.body), inputs)
    return Response.json(routeResult)
  })
  assert.equal(requests, 1)
  assert.deepEqual(http, { ...mcp, source: endpoint })
})

test('routes need live opt-in, two reviewed chains and a public read-only search', async () => {
  for (const args of [routeArgs, ['--live', '--route', arb.chainId, arb.chainId],
    ['--live', '--api', '--route', 'evm:97477', world.chainId], ['--live', ...routeArgs, 'extra']]) {
    const { send, calls } = fixture()
    await assert.rejects(lookup(args, send), /Usage|reviewed/)
    assert.equal(calls.length, 0)
  }
  for (const change of [{ id: 'bridgeQuote' }, { name }, { method: 'GET' }, { publicAccess: false },
    { scope: 'quotes:read' }, { annotations: { readOnlyHint: true, destructiveHint: true } }]) {
    const { send, calls } = fixture({ override: { ...routeMetadata, ...change }, routeResult })
    await assert.rejects(lookup(['--live', ...routeArgs], send), /read-only/)
    assert.equal(calls.length, 3)
  }
})

const readRoute = result => lookup(['--live', '--api', ...routeArgs], async () => Response.json(result))

test('empty route search yields no link, and incomplete or ambiguous responses stop', async () => {
  const empty = await readRoute({ ...routeResult, data: { total: 0, items: [], nextOffset: null } })
  assert.equal(empty.status, 'not-returned')
  assert.equal(empty.routeUrl, null)
  for (const change of [{ state: 'partial' }, { resource: 'other' }, { data: null }])
    await assert.rejects(readRoute({ ...routeResult, ...change }), /Incomplete/)
  for (const change of [{ isPartial: true }, { nextOffset: 1 }, { items: [] }, { total: 2, items: [item, item] }])
    await assert.rejects(readRoute({ ...routeResult, data: { ...routeData, ...change } }), /Incomplete/)
})

test('route identity binds both contracts, their direction and the exact Bitpont path', async () => {
  for (const change of [{ from: world, to: arb }, { from: { ...arb, chainId: world.chainId } },
    { to: { ...world, address: arb.address } }, { to: { ...world, decimals: 18 } },
    { from: { ...arb, symbol: 'USDC.e' } }, { path: '//example.org' }, { path: path + '?extra' },
    { path: '/bridge/evm-480/usdc/arbitrum/usdc/' }]) {
    const data = { ...routeData, items: [{ ...item, ...change }] }
    await assert.rejects(readRoute({ ...routeResult, data }), /identity/)
  }
  const reverse = '/bridge/evm-480/usdc/arbitrum/usdc/'
  const data = { ...routeData, items: [{ from: world, to: arb, path: reverse }] }
  const result = await lookup(['--live', '--api', '--route', world.chainId, arb.chainId],
    async () => Response.json({ ...routeResult, data }))
  assert.equal(result.routeUrl, 'https://www.bitpont.com' + reverse)
})
