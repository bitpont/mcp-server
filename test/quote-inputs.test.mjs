import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { inspectInputs } from '../examples/quote-inputs.mjs'
import pkg from '../package.json' with { type: 'json' }

test('all 26 swap selectors resolve to distinct, base-unit quote schemas', () => {
  const { version, inputs } = inspectInputs(['--swaps'])
  assert.equal(version, pkg.version)
  assert.equal(inputs.length, 26)
  assert.equal(new Set(inputs.map(t => t.name)).size, 26)
  for (const t of inputs) {
    assert.equal(t.scope, 'quotes:read')
    assert.match(t.amount, /integer base units/)
    assert.ok(t.required.includes('amount'))
  }
  const bySlug = Object.fromEntries(inputs.map(t => [t.selector, t]))
  for (const slug of ['arbitrum', 'arc', 'hyperevm', 'plasma'])
    assert.ok(bySlug[slug].required.includes('wallet'))
  assert.ok(bySlug.aptos.required.includes('owner'))
  assert.ok(bySlug.solana.required.includes('inputMint'))
  assert.ok(bySlug.eclipse.optional.includes('slippageBps'))
  assert.equal(bySlug.sonic.name, 'bitpont_quoteSonicSwap')
  assert.equal(bySlug['sonic-svm'].name, 'bitpont_sonicSvmQuote')
})

test('the adapter accepts display units and preserves network-specific wallet guidance', () => {
  const { inputs: [tron, adapter, arb] } = inspectInputs(['tron', 'adapter', 'arbitrum'])
  assert.equal(tron.name, 'bitpont_tronQuote')
  assert.ok(![...tron.required, ...tron.optional].includes('wallet'))
  assert.match(adapter.amount, /Human-readable/)
  assert.match(adapter.description, /wallet for EVM and Aptos/)
  assert.ok(adapter.optional.includes('wallet'))
  assert.match(arb.amount, /integer base units/)
  assert.equal(arb.name, 'bitpont_quoteArbitrumSwap')
})

test('bridge token and route discovery are distinct from a direct quote', () => {
  const { inputs: [tokens, routes, bridge] } = inspectInputs(['tokens', 'routes', 'bridge'])
  assert.deepEqual(tokens.required, ['chainId'])
  assert.equal(tokens.scope, 'discovery:read')
  assert.equal(routes.scope, 'discovery:read')
  assert.ok(routes.optional.includes('sourceNetwork'))
  assert.equal(routes.amount, undefined)
  assert.equal(bridge.scope, 'quotes:read')
  assert.ok(['sourceChain', 'destinationChain', 'amount'].every(k => bridge.required.includes(k)))
  assert.match(bridge.amount, /integer base units/)
})

test('unknown, repeated and live inputs fail without echoing user data', () => {
  for (const args of [[], ['arb'], ['--live'], ['tron', 'tron'], ['--swaps', 'arc'], ['constructor']])
    assert.throws(() => inspectInputs(args), /Use --swaps/)
  const script = fileURLToPath(new URL('../examples/quote-inputs.mjs', import.meta.url))
  const result = spawnSync(process.execPath, [script, '--wallet', 'synthetic-value'], { encoding: 'utf8' })
  assert.equal(result.status, 1)
  assert.equal(result.stdout, '')
  assert.doesNotMatch(result.stderr, /synthetic-value/)
})
