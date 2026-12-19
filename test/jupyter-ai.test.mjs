import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const url = 'https://www.bitpont.com/api/v1/mcp'
const guide = read('guides/jupyter-ai/README.md')

test('Jupyter AI uses one hosted HTTP entry with no extra options or credentials', () => {
  const settings = JSON.parse(read('guides/jupyter-ai/bitpont.json'))
  assert.deepEqual(settings, { mcp_servers: [{ type: 'http', name: 'bitpont', url }] })
})

test('Jupyter guide links to the reviewed sample and explains discovery metadata', () => {
  assert.ok(read('README.md').includes('](guides/jupyter-ai/README.md)'))
  assert.ok(guide.includes('](bitpont.json)'))
  assert.ok(guide.includes(url))
  assert.ok(guide.includes('chat and persona IDs'))
})

test('The only dispatch example is the public hourly BTC chart', () => {
  const blocks = [...guide.matchAll(/```json\n([\s\S]*?)\n```/g)]
  assert.equal(blocks.length, 1)
  assert.deepEqual(JSON.parse(blocks[0][1]), {
    name: 'bitpont_read_gmx_chart', arguments: { market: 'btc', interval: '1h' }
  })
})
