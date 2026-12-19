/** Offline checks for MCPorter's JSON output. Never follow a returned URL. */
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const target = '/treasury/base/multisig-lending/'

export function permissions (tool) {
  if (tool?.id !== 'site.search' || tool.name !== 'bitpont_read_site_search' ||
      tool.method !== 'GET' || tool.scope !== 'discovery:read' || tool.publicAccess !== true ||
      tool.annotations?.readOnlyHint !== true || tool.annotations?.destructiveHint !== false) {
    throw new Error('Expected the public read-only site search. Stop here.')
  }
  return { name: tool.name, scope: tool.scope, method: tool.method }
}

export function listing (reply) {
  const page = reply?.data
  if (reply?.resource !== 'site.search' || reply.state !== 'available' ||
      page?.query !== 'multisig lending' || page.page !== 1 || page.limit !== 5 ||
      !Array.isArray(page.results) || page.results.length > 5) {
    throw new Error('Expected page one of the Treasury search.')
  }
  const matches = page.results.filter(row => row?.url === target)
  if (matches.length !== 1 || matches[0].network !== 'base' ||
      matches[0].group !== 'Treasury' || matches[0].approximate !== false) {
    throw new Error('Could not verify a unique exact Base Treasury entry on this page.')
  }
  return {
    url: 'https://www.bitpont.com' + target,
    coverage: 'first page only',
    freshness: reply.freshness === 'observed' ? 'observed' : 'unverified'
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [mode, file] = process.argv.slice(2)
    if (!['permissions', 'listing'].includes(mode) || !file || process.argv.length !== 4) {
      throw new Error('Usage: node verify.mjs permissions|listing file.json')
    }
    const value = JSON.parse(readFileSync(file, 'utf8'))
    console.log(JSON.stringify(mode === 'permissions' ? permissions(value) : listing(value), null, 2))
  } catch (error) {
    console.error(error instanceof SyntaxError ? 'Expected JSON from MCPorter.' : error.message)
    process.exitCode = 1
  }
}
