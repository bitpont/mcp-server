# Find the Base Safe treasury page with MCPorter

Use [MCPorter's CLI](https://github.com/openclaw/mcporter) to distinguish the Safe dashboard from similarly named supply and repayment pages. This [Bitpont hosted MCP](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) lookup needs no wallet, model or API key.

## Review the connection

Use an existing, trusted MCPorter installation. The commands below use MCPorter 0.18.0. Review [bitpont.json](bitpont.json) in an empty directory. It points to `https://www.bitpont.com/api/v1/mcp?catalog=compact` and includes no additional imports, commands or headers. Using this file explicitly leaves your saved servers unchanged.

```sh
mcporter --config bitpont.json list bitpont --brief --no-oauth
```

Look for `bitpont_searchTools`, `bitpont_getTool` and `bitpont_callTool`. The dispatcher can perform additional actions. Stop if asked to sign in or if a command fails. On HTTP 429, follow [Bitpont’s retry guidance](https://www.bitpont.com/developers/free-access/).

## Inspect the search tool

```sh
mcporter --config bitpont.json call bitpont.bitpont_getTool \
  --args '{"name":"bitpont_read_site_search"}' --output json --no-oauth
```

Check the exact name, method `GET`, scope `discovery:read`, public access, read-only hint and non-destructive hint. If any check fails or the result is unclear, stop before dispatch.

## Run one directory search

The following command sends the specified public query to Bitpont. Review it before running.

```sh
mcporter --config bitpont.json call bitpont.bitpont_callTool \
  --args '{"name":"bitpont_read_site_search","arguments":{"q":"multisig lending","network":"base","group":"Treasury","limit":"5"}}' \
  --output json --no-oauth
```

Look for exactly one exact match in the Base treasury results with path `/treasury/base/multisig-lending/`. Compare it with [Safe USDC Lending & Repayment on Base](https://www.bitpont.com/treasury/base/multisig-lending/). Coverage is limited to five results. A directory match establishes no account access, liquidity or current lending terms.
