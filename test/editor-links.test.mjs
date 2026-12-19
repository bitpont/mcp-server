import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const guide = readFileSync(new URL('../README.md', import.meta.url), 'utf8')
const url = 'https://www.bitpont.com/api/v1/mcp'

function setupLink(prefix) {
  const links = [...guide.matchAll(/\]\((https?:\/\/[^)]+)\)/g)]
    .map(match => match[1]).filter(href => href.startsWith(prefix))
  assert.equal(links.length, 1)
  const link = new URL(links[0])
  assert.equal(link.origin + link.pathname, prefix)
  assert.equal(link.hash, '')
  return link.searchParams
}

function manualConfig(path) {
  const block = guide.split(path)[1].split('</details>')[0]
  return JSON.parse(block.split('```json')[1].split('```')[0])
}

test('VS Code installation and manual setup specify only the hosted HTTP connection', () => {
  const params = setupLink('https://vscode.dev/redirect')
  assert.deepEqual([...params.keys()], ['url'])
  const inner = params.get('url')
  const prefix = 'vscode:mcp/install?'
  assert.ok(inner.startsWith(prefix))
  const config = JSON.parse(decodeURIComponent(inner.slice(prefix.length)))
  assert.deepEqual(config, { name: 'bitpont', type: 'http', url })
  assert.deepEqual(manualConfig('.mcp.json'), {
    mcpServers: { bitpont: {
      type: 'http', url, tools: ['bitpont_searchTools', 'bitpont_getTool', 'bitpont_callTool']
    } }
  })
})

test('Cursor installation matches the manual config without credentials or automatic approvals', () => {
  const params = setupLink('https://cursor.com/install-mcp')
  assert.deepEqual([...params.keys()].sort(), ['config', 'name'])
  assert.equal(params.get('name'), 'bitpont')
  const config = JSON.parse(Buffer.from(params.get('config'), 'base64').toString('utf8'))
  assert.deepEqual(config, { url })
  assert.deepEqual(manualConfig('.cursor/mcp.json'), { mcpServers: { bitpont: config } })
})
