# Find the Base Safe treasury page with MCPorter

A support bot may need to distinguish a Safe dashboard from the similarly named supply and repayment pages. Use [MCPorter's CLI](https://github.com/openclaw/mcporter) to find the dashboard through Bitpont’s hosted MCP server. The lookup needs no wallet address, model or API key. It never opens a page or requests a transaction.

## Start in an empty directory

Use Node.js 24 and a POSIX shell. Save [bitpont.json](https://raw.githubusercontent.com/bitpont/mcp-server/main/guides/mcporter/bitpont.json) and [verify.mjs](https://raw.githubusercontent.com/bitpont/mcp-server/main/guides/mcporter/verify.mjs) together and review them. The configuration names one public HTTP endpoint, with no headers, editor imports or commands. Use it as a separate file. There is no need to change your saved servers.

```sh
npm install --prefix . --ignore-scripts --omit=optional --save-exact mcporter@0.18.0
mcp=./node_modules/.bin/mcporter
"$mcp" --config bitpont.json list bitpont --brief --no-oauth
```

Check for `bitpont_searchTools`, `bitpont_getTool` and `bitpont_callTool`. The last tool can dispatch other actions. Keep its approval under your control. Stop if asked to sign in or if a command fails. On HTTP 429, respect [Bitpont’s retry guidance](https://www.bitpont.com/developers/free-access/).

## Inspect the search tool

```sh
"$mcp" --config bitpont.json call bitpont.bitpont_getTool \
  --args '{"name":"bitpont_read_site_search"}' --output json --no-oauth > tool.json &&
node verify.mjs permissions tool.json
```

Continue only if this prints `bitpont_read_site_search`, `discovery:read` and `GET`. The local check also requires public access and read-only, non-destructive annotations.

## Run one directory search

```sh
"$mcp" --config bitpont.json call bitpont.bitpont_callTool \
  --args '{"name":"bitpont_read_site_search","arguments":{"q":"multisig lending","network":"base","group":"Treasury","limit":"5"}}' \
  --output json --no-oauth > page.json &&
node verify.mjs listing page.json
```

Compare the link with [Safe USDC Lending & Repayment on Base](https://www.bitpont.com/treasury/base/multisig-lending/) or [the same API search](https://www.bitpont.com/api/v1/read/site.search?q=multisig%20lending&network=base&group=Treasury&limit=5). The verifier only returns the known Bitpont URL if exactly one result matches the path, network and group and is marked exact. It ignores remote descriptions.

Coverage is limited to the first five results. An absent match on that page does not rule out a listing elsewhere. Directory freshness may be unknown. The result establishes no account access, liquidity or current lending terms.

From a checkout, run `node --test guides/mcporter/verify.test.mjs` in the repository root for offline checks.
