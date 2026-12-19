import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { permissions, listing } from './verify.mjs'

const tool = {
  id: 'site.search', name: 'bitpont_read_site_search', method: 'GET', scope: 'discovery:read',
  publicAccess: true, annotations: { readOnlyHint: true, destructiveHint: false }
}
const entry = { url: '/treasury/base/multisig-lending/', network: 'base', group: 'Treasury', approximate: false }
const page = (...results) => ({
  resource: 'site.search', state: 'available', freshness: 'unknown',
  data: { query: 'multisig lending', page: 1, limit: 5, results }
})

test('MCPorter uses only the hosted endpoint with no imports, headers or local command', () => {
  const config = JSON.parse(readFileSync(new URL('./bitpont.json', import.meta.url), 'utf8'))
  assert.deepEqual(config, { mcpServers: { bitpont: { baseUrl: 'https://www.bitpont.com/api/v1/mcp' } }, imports: [] })
})

test('check the original tool, public scope, method and annotations', () => {
  assert.equal(permissions(tool).name, tool.name)
  for (const change of [{ id: 'other' }, { name: 'other' }, { method: 'POST' }, { publicAccess: false },
    { scope: 'other' }, { annotations: { readOnlyHint: true, destructiveHint: true } }, { annotations: {} }]) {
    assert.throws(() => permissions({ ...tool, ...change }))
  }
})

test('only return the known page, keeping coverage and uncertainty explicit', () => {
  assert.deepEqual(listing(page({ ...entry, url: '/other/' }, entry)), {
    url: 'https://www.bitpont.com/treasury/base/multisig-lending/',
    coverage: 'first page only', freshness: 'unverified'
  })
})

test('reject unverified matches, duplicates and incorrect pages', () => {
  for (const change of [{ url: '//other.example/' }, { group: 'Swaps' }, { network: 'ethereum' },
    { approximate: true }, { approximate: null }]) {
    assert.throws(() => listing(page({ ...entry, ...change })))
  }
  for (const reply of [page(), page(entry, entry), { ...page(entry), state: 'error' },
    { ...page(entry), data: { ...page(entry).data, page: 2 } }]) {
    assert.throws(() => listing(reply))
  }
})
