import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { inspectReserves } from '../guides/ai-sdk/aave-usdc.mjs'

const name = 'bitpont_read_aave_reserve'
const meta = {
  name, id: 'aave.reserve', method: 'GET', publicAccess: true, scope: 'discovery:read',
  annotations: { readOnlyHint: true, destructiveHint: false }
}
const base = {
  slug: 'base', chainId: 8453, asset: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
  decimals: 6, symbol: 'USDC', liquidity: '9007199254740993000001', active: true,
  frozen: false, paused: false
}
const eth = { ...base, slug: 'ethereum', chainId: 1, asset: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
  paused: true, liquidity: '1' }
const snapshot = data => ({ resource: 'aave.reserve', state: 'available', freshness: 'observed',
  observedAt: 1704067200000, data })

function fixture(...replies) {
  const calls = []
  return { calls, async callTool({ name, arguments: args }) {
    calls.push([name, args])
    return { structuredContent: replies.shift() }
  } }
}

test('reads only the two pinned reserves and preserves exact amounts and pause flags', async () => {
  const client = fixture(meta, snapshot(base), snapshot(eth))
  const [a, b] = await inspectReserves(client)
  assert.deepEqual(client.calls, [
    ['bitpont_getTool', { name }],
    ['bitpont_callTool', { name, arguments: { network: 'base' } }],
    ['bitpont_callTool', { name, arguments: { network: 'ethereum' } }]
  ])
  assert.equal(a.liquidityUSDC, '9007199254740993.000001')
  assert.equal(b.liquidityUSDC, '0.000001')
  assert.equal(b.paused, true)
  assert.equal(a.observedAt, '2024-01-01T00:00:00.000Z')
  assert.equal(a.market, 'https://www.bitpont.com/earn/base/aave/usdc/')
})

test('stops before dispatch if the tool identity or permissions change', async () => {
  for (const change of [{ publicAccess: false }, { name: name + '2' }, { id: 'other' },
    { method: 'POST' }, { annotations: { readOnlyHint: true } }, { scope: 'other' }]) {
    const client = fixture({ ...meta, ...change })
    await assert.rejects(inspectReserves(client), /read-only/)
    assert.equal(client.calls.length, 1)
  }
})

test('rejects mismatched assets, invalid balances and incomplete observations without retrying', async () => {
  for (const bad of [snapshot(eth), ...[{ asset: eth.asset }, { decimals: 18 }, { paused: null },
    { liquidity: 1 }, { liquidity: '-5' }].map(patch => snapshot({ ...base, ...patch })),
    { ...snapshot(base), state: 'partial' }, { ...snapshot(base), freshness: 'unknown' }]) {
    const client = fixture(meta, bad)
    await assert.rejects(inspectReserves(client), /identity|fields|observation/)
    assert.equal(client.calls.length, 2)
  }
})

test('requires explicit live mode before loading the optional SDK', () => {
  const path = fileURLToPath(new URL('../guides/ai-sdk/aave-usdc.mjs', import.meta.url))
  const result = spawnSync(process.execPath, [path], { encoding: 'utf8', timeout: 10000, env: { SystemRoot: process.env.SystemRoot } })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Usage: node aave-usdc.mjs --live/)
})
