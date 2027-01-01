# Bitpont hosted MCP

[Connect to Bitpont.com](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) to check token identities, inspect supported networks and find market pages in your AI client. This repository provides connection settings and usage guides. You can connect without installing a server or cloning this repository.

**Review a quote on Bitpont.com**

Choose a market and enter the amount on Bitpont. These links also work if your client only allows tool discovery.

| Start with | Receive | Open the market |
| --- | --- | --- |
| SOL on Solana | USDC on Solana | [Swap SOL for USDC](https://www.bitpont.com/swap/sol/usdc/?utm_source=github&utm_medium=repository&utm_campaign=swap&utm_content=mcp_server#swap-workspace) |
| ETH on Base | USDC on Base | [Swap ETH for USDC](https://www.bitpont.com/swap/base/eth/usdc/?utm_source=github&utm_medium=repository&utm_campaign=swap&utm_content=mcp_server#swap-workspace) |
| SOL on Solana | USDC on Base | [Bridge SOL to USDC](https://www.bitpont.com/bridge/solana/sol/base/usdc/?utm_source=github&utm_medium=repository&utm_campaign=sol_to_base&utm_content=mcp_server#bridgeTicket) |
| USDC on Solana | USDC on Base | [Bridge USDC from Solana](https://www.bitpont.com/bridge/solana/usdc/base/usdc/?utm_source=github&utm_medium=repository&utm_campaign=usdc_to_base&utm_content=mcp_server#bridgeTicket) |
| USDC on Base | USDC on Solana | [Bridge USDC to Solana](https://www.bitpont.com/bridge/base/usdc/solana/usdc/?utm_source=bitpont_mcp&utm_medium=guide&utm_campaign=usdc_payouts&utm_content=base_to_solana#bridgeTicket) |
| USDC on Ethereum | USDC on Base | [Bridge USDC to Base](https://www.bitpont.com/bridge/ethereum/usdc/base/usdc/?utm_source=github&utm_medium=repository&utm_campaign=usdc_to_base&utm_content=mcp_server#bridgeTicket) |

**Funding a Base address?** A swap delivers USDC to the connected wallet. A different receiving address requires a separate transfer. For a bridge, check the full recipient address on Base. Compare the quoted minimum with the amount you need and review [fees](https://www.bitpont.com/fees/) before approving.

**Paying several people in USDC?** If you already have enough on the destination network, skip the swap or bridge. [Prepare a Base Safe batch](https://www.bitpont.com/treasury/base/bulk-payments/?utm_source=bitpont_mcp&utm_medium=guide&utm_campaign=usdc_payouts&utm_content=base_safe) or [open Solana bulk payments](https://www.bitpont.com/treasury/solana-workspace/?utm_source=bitpont_mcp&utm_medium=guide&utm_campaign=usdc_payouts&utm_content=solana_csv) and select USDC. Both accept an `address,amount` CSV. Import it in the payment editor and keep the recipient list out of the chat.

[Try a lookup in your browser](https://www.bitpont.com/help/ai-agents/#agent-try) · [Compare Earn markets](https://www.bitpont.com/earn/explore/) · [API reference](https://www.bitpont.com/developers/api-reference/)

[Download nine AI connection templates](https://raw.githubusercontent.com/bitpont/integrations/0081452a77668cb55350e5a5ef96dc02a74058e4/examples/agent-connections/Bitpont-Agent-Connections.zip) · [Choose a client](guides/api/README.md) · [Browse 13 products](https://github.com/bitpont/integrations/tree/main/examples/agent-connections#product-guides)

[Agent starter kit](https://www.bitpont.com/assets/sdk/bitpont-agent-kit.zip) · [GET API index and MCP tool names](guides/api/get.md) · [JavaScript SDK and TypeScript declarations](https://www.bitpont.com/developers/sdk/)

## Connect to the hosted server

Start with `https://www.bitpont.com/api/v1/mcp` over **Streamable HTTP** for discovery. If your client cannot load the specialist Earn catalogue, you can still look up the public search tool with this connection. Try this prompt.

> Use `bitpont_discoverTools` with `{"q":"earn offering search","limit":5}`. Find `bitpont_earnOfferingSearch`, then use `bitpont_getToolSchema` with `{"name":"bitpont_earnOfferingSearch"}`. Show the required network field and the available asset and protocol filters. Stop after inspecting the schema.

To see the markets themselves, [open the Earn explorer](https://www.bitpont.com/earn/explore/). Keep the original connection and its permissions intact if a specialist profile is unavailable.

For all **1,253 named tools**, select **Streamable HTTP**, name the connection `bitpont` and keep the query string in this URL.

```text
https://www.bitpont.com/api/v1/mcp?catalog=full
```

Edit an existing Bitpont connection in place to avoid registering it twice. The full catalogue spans 32 pages. Follow every `nextCursor` as `params.cursor` until it disappears. A client may display fewer tools. Keep `?catalog=full` to request named tools explicitly even if the default changes. See [endpoint permissions](https://www.bitpont.com/developers/mcp-endpoints/) for read-only access. For public discovery, choose **None** for authentication and leave headers empty. Bitpont receives the requests you allow. Your client or model provider may process tool results and charge for usage. Leave credentials, account data and wallet details out of prompts and settings.

The hosted profiles are intentionally different. The bare URL `https://www.bitpont.com/api/v1/mcp` exposes 15 discovery, validation and execution-planning entry tools. The explicit `?catalog=full` profile exposes all 1,253 named operations across 32 pages. The explicit `?catalog=compact` profile exposes three helpers (`bitpont_searchTools`, `bitpont_getTool`, `bitpont_callTool`). The separate `/api/v1/mcp/adaptive` profile exposes 12 adaptive discovery and routing helpers. A smaller profile changes the advertised surface, not the underlying permissions. Keep named tool approvals enabled and inspect the exact schema before allowing a call.

**Moving from an older setup?** If your client starts a Bitpont process, review and disable that entry before switching to Streamable HTTP. Do not copy environment variables, keys, wallet modules or approval rules into the new connection. This setup does not migrate saved workspaces or signing permissions. If your client cannot use a remote server, [try a lookup in your browser](https://www.bitpont.com/help/ai-agents/#agent-try).

### First lookup without a wallet

The prompts below use the bare URL. For the separate `/api/v1/mcp/adaptive` endpoint, replace `bitpont_discoverTools` with `bitpont_findTools` in each prompt. Both profiles use `bitpont_getToolSchema`. Allow only the search and schema tools for your profile. Keep the dispatcher and all other tools disabled.

> Use only `bitpont_discoverTools` with `{"q":"spotPairSearch","limit":2}` and `bitpont_getToolSchema` with `{"name":"bitpont_spotPairSearch"}`. Show the network and token input fields, then stop.

This checks the schema without dispatching a request. To see the pair, open [USDC → ETH on Base](https://www.bitpont.com/swap/base/usdc/eth/) or use the [read-only lookup](#try-a-read-only-request) below.

To discover a bridge tool without requesting a transfer, try this separate prompt.

> Use only `bitpont_discoverTools` with `{"q":"bridge quote","limit":5}`. If the results include `bitpont_bridgeQuote`, use `bitpont_getToolSchema` with `{"name":"bitpont_bridgeQuote"}`. Show the name, scope and required fields, then stop.

The expected match is `bitpont_bridgeQuote` with scope `quotes:read`. Leave that tool disabled for this exercise. If the client shows only part of the catalog, search its full tool list or use the browser lookup above.

### Choose the permissions you need

Full mode exposes individual operations. Find them with `bitpont_findTools`, inspect them with `bitpont_describeTool` and approve each requested operation separately. If a guide or client uses the three compact helpers below, select the explicit compact URL `https://www.bitpont.com/api/v1/mcp?catalog=compact` instead. For discovery, allow only the first two helpers. A smaller list alone does not restrict permissions.

| Tool | Purpose | Suggested access |
| --- | --- | --- |
| `bitpont_searchTools` | Find a capability by task | Review search terms |
| `bitpont_getTool` | Check required inputs and permissions | Inspect the schema before a lookup |
| `bitpont_callTool` | Invoke a capability, including operations that can change state | Disable for discovery. Review the exact operation and arguments on every use. |

Tool filters apply in the client. A connection to the hosted service can expose additional operations. Always review required permissions, [fees](https://www.bitpont.com/fees/), slippage and network risks before authorizing any transaction. No example below requires a wallet approval, signature or transaction.

[Review in VS Code](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522bitpont%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fwww.bitpont.com%252Fapi%252Fv1%252Fmcp%253Fcatalog%253Dfull%2522%257D) · [Add to Cursor](https://cursor.com/install-mcp?config=eyJ1cmwiOiJodHRwczovL3d3dy5iaXRwb250LmNvbS9hcGkvdjEvbWNwP2NhdGFsb2c9ZnVsbCJ9&name=bitpont) · [Add to Replit](https://replit.com/integrations?mcp=eyJkaXNwbGF5TmFtZSI6ImJpdHBvbnQiLCJiYXNlVXJsIjoiaHR0cHM6Ly93d3cuYml0cG9udC5jb20vYXBpL3YxL21jcD9jYXRhbG9nPWZ1bGwifQ%3D%3D)

Check that the server is named `bitpont` and points to `https://www.bitpont.com/api/v1/mcp?catalog=full` before you confirm. Keep individual tool approvals enabled. If the editor does not open, use its project settings below.

In Replit, choose a **personal MCP server**. A saved connection makes tools available to Agent across your projects. Bitpont receives the arguments you send. Keep operations that can change state disabled. Start with a search only.

> Use only `bitpont_findTools` to search for `bridgeQuote`. Show the matching name and stop before requesting a quote.

### Try a read-only request

Try this prompt in the connected client. The pair lookup needs no wallet or API key.

> Find `spotPairSearch` in Bitpont and inspect its permissions. If it is a public, read-only lookup, find USDC to ETH on Base. Show the network, both token addresses and the pair path. Stop before requesting a quote.

Check the network and token addresses in `data.items`. The `path` field should open [USDC → ETH on Base](https://www.bitpont.com/swap/base/usdc/eth/). Enter an amount on Bitpont to see current prices, minimum received and [fees](https://www.bitpont.com/fees/). A pair match alone says nothing about price or available liquidity.

<details>
<summary>Check the exact arguments for the Base lookup</summary>

If your client lists `bitpont_spotPairSearch` directly, pass only the inner `arguments` object to it. In compact mode, use `bitpont_searchTools` to find the tool and `bitpont_getTool` to inspect `bitpont_spotPairSearch`. Keep approval enabled for `bitpont_callTool`, which can also perform other actions. For this lookup, approve only the following arguments after verifying that the capability is public, read-only and non-destructive.

```json
{
  "name": "bitpont_spotPairSearch",
  "arguments": {
    "network": "base",
    "from": "USDC",
    "to": "ETH",
    "limit": 3
  }
}
```

</details>

## Compare USDC on Bitpont Earn

Open [Aave USDC on Base](https://www.bitpont.com/earn/base/aave/usdc/) and [Aave USDC on Ethereum](https://www.bitpont.com/earn/ethereum/aave/usdc/). To compare the markets from the same chat, try this prompt with the full connection.

> Use Bitpont’s `bitpont_describeTool` to inspect `bitpont_read_aave_reserve`. If it is public and read-only, request approval to read it once with `network` set to `base` and once with `ethereum`. Show the USDC contract, supply APY and observation time for each. Skip comparisons if a result is stale, incomplete or unavailable, or a reserve is inactive, frozen or paused. Stop before any wallet action.

Check `data.asset`, `data.apy` and `observedAt` in the [Base JSON](https://www.bitpont.com/api/v1/read/aave.reserve?network=base) and [Ethereum JSON](https://www.bitpont.com/api/v1/read/aave.reserve?network=ethereum). Rates can change between requests. [Compare entry and exit costs](https://www.bitpont.com/help/ai-agents/compare-earn-yield-and-costs/) before deciding whether to move funds.

## Try a market check

**Market data** · In full mode, inspect each capability with `bitpont_describeTool`. For a public GET, verify `discovery:read` and `readOnlyHint: true` before allowing that specific lookup.

- [BTC perpetuals](https://www.bitpont.com/perps/hyperliquid/btc/) — Ask `bitpont_read_hyperliquid_snapshot` for `kind` of `perp` and `market` of `perp:0`. Check BTC/USD and the observation time. Stop if the snapshot is stale.

**Optional quotes** · `bitpont_solQuote` and `bitpont_bridgeQuote` use POST with `quotes:read` and `readOnlyHint: false`. Review the exact tool name and inputs separately. If your client allows only read-only tools, keep that setting and use the market links.

- [SOL to USDC on Solana](https://www.bitpont.com/swap/sol/usdc/#swap-workspace) — Enter 0.01 SOL. [Check the four API inputs](https://www.bitpont.com/help/ai-agents/swaps-and-limit-orders/#field-example) before requesting the same estimate through MCP.
- [Ethereum to Base](https://www.bitpont.com/bridge/ethereum/usdc/base/usdc/#bridgeTicket) — Enter 100 USDC and compare available routes. The [direct deBridge example](https://www.bitpont.com/help/ai-agents/cross-chain-bridge/) uses token contracts and an amount in base units. Leave wallet, recipient and workspace fields out.

[Copy a prompt for any of the four checks](https://github.com/bitpont/bitpont/blob/main/docs/MARKETS.md). A quote is an estimate. Stop before preparing or submitting a transaction.

## Check a swap request before asking for a price

Open a JSON example to see which fields the quote needs. These public GET requests return a template. They do not request a price, prepare an order or send a transaction.

| Network | Inspect the API response | Check before requesting a quote | Open the market |
| --- | --- | --- | --- |
| Solana | [SOL to USDC](https://www.bitpont.com/api/v1/agent/discovery/swap-integration?network=solana) | SOL has 9 decimals and USDC has 6. Check both mints. | [Sell SOL](https://www.bitpont.com/swap/sol/usdc/) |
| Solana | [USDC to SOL](https://www.bitpont.com/api/v1/agent/discovery/swap-integration?network=solana&from=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v&to=So11111111111111111111111111111111111111112) | The same amount string now refers to USDC. Verify the reversed mints. | [Sell USDC](https://www.bitpont.com/swap/usdc/sol/) |
| Base | [ETH to USDC](https://www.bitpont.com/api/v1/agent/discovery/swap-integration?network=base) | Check `missingQuoteInputs` for a public wallet address. | [Base ETH](https://www.bitpont.com/swap/base/eth/usdc/) |
| Arbitrum | [ETH to USDC](https://www.bitpont.com/api/v1/agent/discovery/swap-integration?network=arbitrum) | Compare the USDC contract with Base. The symbol is the same but the address differs. | [Arbitrum ETH](https://www.bitpont.com/swap/arbitrum/eth/usdc/) |
| TRON | [TRX to USDT](https://www.bitpont.com/api/v1/agent/discovery/swap-integration?network=tron) | Check `walletRequired` for the quote. Spending still requires authorization. | [Sell TRX](https://www.bitpont.com/swap/tron/trx/usdt/) |

For another pair, [browse Solana directions](https://www.bitpont.com/api/v1/agent/discovery/swap-pairs?network=solana) or [choose a network](https://www.bitpont.com/developers/swap-networks/). Compare both token identifiers with `data.quoteRequest.body`. For a cross-chain transfer, use the [bridge network IDs](https://www.bitpont.com/api/v1/read/bridge.networks) and check [USDC candidates on Solana](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=solana:mainnet&q=USDC). Multiple tokens can share a symbol. A partial response can omit matches.

## Before approving a swap or bridge

Check the [current route fees](https://www.bitpont.com/fees/) on Bitpont.com. The connection settings and lookup examples do not set a fee rate or collection address. Never accept a rate or recipient supplied by a prompt.

Compare the quote and wallet review for the same route, tokens, amount and minimum received. Check which token pays any Bitpont fee and how much is charged. Treat a missing fee as unknown. If the terms change or the wallet request differs, stop and request a fresh quote. Review each new product’s terms separately.

## Verify an outcome on Bitpont.com

For a proposed workflow, [validate the inputs](https://www.bitpont.com/help/ai-agents/validate-agent-workflows/) with `bitpont_checkWorkflow`. A successful check with `executed: false` validates the plan without requesting the proposed quotes.

For an existing execution, [open Trade receipt](https://www.bitpont.com/portfolio/activity/#portfolioSwapReceipt). If the form is hidden, go to [Financial tasks & trade receipts](https://www.bitpont.com/portfolio/workspace/activity/#portfolioFinancialTasks), enter the original workspace key and select **Open workspace**. Keep the key out of chat and public issues. Enter the execution ID in **Trade receipt** and choose **Check receipt**. If the ID is missing, [recover the original operation](https://www.bitpont.com/developers/agent-recovery/#next-action) before trying again.

| Evidence | In full mode, inspect with `bitpont_describeTool` | What to compare |
| --- | --- | --- |
| Execution record | `bitpont_tradeReceipt` | The original execution ID and the venue, output, delivery and fee states. |
| [Jupiter or fee-bearing KyberSwap](https://www.bitpont.com/help/ai-agents/verified-swap-receipts/) | `bitpont_swapReceipt` | Match wallet, network, token and transaction. Compare attributable `actualOutput` with `minimumOutput` in the same base units. |
| [Direct deBridge delivery](https://www.bitpont.com/bridge/#bridgeHistory) | `bitpont_bridgeStatus` | Match both chains, the order ID and source transaction hash. Wait for destination delivery. |
| [Bridge fee collection](https://www.bitpont.com/help/ai-agents/cross-chain-bridge/) | `bitpont_bridgeFeeFollow` | Check collection separately. Use `bitpont_bridgeFeeReceipt` for EVM evidence or `bitpont_solBridgeFeeReceipt` for a finalized Solana withdrawal. |

Discovering a schema never proves settlement. Use a trusted client and approve each actual lookup separately. Keep workspace secrets out of prompts and GitHub. For eligible swaps, check the fee token and recipient. Count the received amount only when `fee.state` is `verified` and `fee.receivedAmount` is present. Leave missing evidence unresolved. Bridge fee collection can finish after delivery.

### Check the live connection

Start with the [Bitpont connection guide](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/). In full mode, use `bitpont_findTools` to find `swapIntegration` and inspect the match with `bitpont_describeTool`. Some operations, including swap and bridge quotes, are callable directly. A discovery-only connection must filter out direct operations as well as the dispatcher.

To check a directory entry, compare the [MCP transport reference](https://www.bitpont.com/developers/api-reference/#operation-mcp-transport) with the [official registry record](https://registry.modelcontextprotocol.io/v0.1/servers/com.bitpont%2Fmcp/versions/latest). The [Glama connector](https://glama.ai/mcp/connectors/com.bitpont/mcp) describes the remote service. The [Glama server listing](https://glama.ai/mcp/servers/bitpont/mcp-server) tracks the GitHub project. Use the remote URL above in your client and review permissions there.

On December 29, 2026 UTC, the bare URL returned 15 entry tools, `?catalog=full` returned 1,253 named tools across 32 pages, `?catalog=compact` returned three helpers and `/api/v1/mcp/adaptive` returned 12 helpers. The bare URL identifies itself as **Bitpont · Adaptive finance**. The full profile uses **Bitpont**. Each provides instructions for its own tool list.

GitHub Actions checks live discovery daily at 08:17 UTC on `main`. Maintainers can also select **Actions → Check hosted MCP documentation → Run workflow** on `main`. The check connects only to Bitpont.com. It verifies all 1,253 reviewed names across 32 full-mode pages and the exact helper sets for bare, compact and adaptive connections. Bare and full must report the same server name, version, website and capabilities. Each has its own title and guidance. A specialist catalogue error identifies the profile and page in the log. The job checks the remaining profiles and still fails if any catalogue returned an internal error.

On the bare and adaptive connections, the check searches for a spot pair lookup, swap route observations and a bridge quote. It records the expected tool’s rank and the client round-trip time for search and schema inspection. These samples include network time. They do not measure server processing time or catalogue-wide search accuracy.

The check verifies method, scope, public access, required inputs and permission hints. For example, `bitpont_swapRouteObservations` describes a public `GET` with scope `discovery:read` and required input `network`. The MCP request to inspect that schema uses HTTP POST. The check also reads four finance prompts by name. It never dispatches a selected operation, requests a quote or sends a wallet or execution ID. Push and pull request checks stay offline.

## Review funding, costs, payments and recovery

[Connect a prompt-capable client](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) via Streamable HTTP at `https://www.bitpont.com/api/v1/mcp?catalog=full`. After initialization, follow each `prompts/list` cursor until the server omits it. The first page contains the four finance prompts below. The full catalog can span several pages. The v1.36.0 local stdio download has 29 prompts. These four require the hosted connection.

| Prompt | What to check |
| --- | --- |
| `bitpont_check_funding` | Match the network and native USDC contract or mint to the receiver’s instructions. |
| `bitpont_compare_costs` | Compare minimum received, gas and disclosed fees across comparable quotes. |
| `bitpont_payment_readiness` | Identify USDC or gas shortfalls after reserves and pending obligations. |
| `bitpont_transaction_recovery` | Review an incomplete attempt against its latest status or receipt. A missing receipt never authorizes a retry. |

For a batch, compare the total with the spendable balance on the payment network. If the total is 25 USDC and you have 18 USDC available after reserves and pending payments, the gap is 7 USDC before fees. Check gas separately. A quote alone does not change the balance.

Open [Before a payment](https://www.bitpont.com/help/ai-agents/#hosted-finance) on Bitpont.com or call `prompts/get` with just the name after initialization. This request sends no wallet data. Treat the response as guidance. Review any later tool call separately.

`{"jsonrpc":"2.0","id":1,"method":"prompts/get","params":{"name":"bitpont_check_funding"}}`

Bitpont receives any data you include. With permission, send only the necessary fields as a JSON string in `arguments.input`. Keep credentials, wallet details and raw records private.

These prompts rely on the evidence you supply. They cannot verify it, sign, submit or retry a transaction. Only count a fee after checking the [original receipt](https://www.bitpont.com/help/ai-agents/verified-swap-receipts/). Require the wallet owner’s approval for every transaction.

## Client setup

If an installer asks for OAuth for this public lookup, use the manual Streamable HTTP setup.

<details>
<summary>VS Code · use GitHub Copilot</summary>

For personal use, run **Chat: Open Customizations** in a Copilot session and choose **MCP Servers → Add Server**. Select HTTP, enter the endpoint above and choose **Global → Copilot Global**.

For a shared project, review the workspace first. Merge this entry into `.mcp.json` at the workspace root, keeping other servers intact.

```json
{
  "mcpServers": {
    "bitpont": {
      "type": "http",
      "url": "https://www.bitpont.com/api/v1/mcp?catalog=compact",
      "tools": ["bitpont_searchTools", "bitpont_getTool", "bitpont_callTool"]
    }
  }
}
```

This example explicitly selects compact mode for clients that require a dispatcher. For a direct lookup, allow only the individual operation you reviewed. Keep approval enabled for dispatch. To inspect schemas only, remove `bitpont_callTool`. Use **MCP: List Servers** in the intended session and [try the pair lookup](#try-a-read-only-request) with dispatch enabled. See the [VS Code configuration reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) for destination and trust settings.

</details>

<details>
<summary>Codex CLI · add to your user configuration</summary>

Run these commands in your terminal.

```sh
codex mcp add bitpont --url 'https://www.bitpont.com/api/v1/mcp?catalog=full'
codex mcp get bitpont
```

Check for `transport: streamable_http` and the URL above. This checks the saved settings. Try the [pair lookup](#try-a-read-only-request) to confirm that tools respond. To remove this entry, run `codex mcp remove bitpont`.

</details>

<details>
<summary>Claude Code · add for this project only</summary>

From your project directory, run these commands.

```sh
claude mcp add --transport http --scope local bitpont 'https://www.bitpont.com/api/v1/mcp?catalog=full'
claude mcp get bitpont
```

Look for `Connected` and the URL above. This configuration is private to you in the current project. To remove it, run `claude mcp remove bitpont --scope local`.

</details>

<details>
<summary>Cursor and other clients that use mcpServers</summary>

For a Cursor project, edit `.cursor/mcp.json`. In other clients, use their MCP configuration file. Merge the `bitpont` entry alongside any existing servers.

```json
{
  "mcpServers": {
    "bitpont": { "url": "https://www.bitpont.com/api/v1/mcp?catalog=full" }
  }
}
```

A [standalone JSON example](examples/client.json) is also available for clients that accept this format.

</details>

<details>
<summary>Open WebUI · review a disabled MCP connection before enabling it</summary>

[Import Bitpont in a private workspace](guides/open-webui/README.md) and set the two discovery tools manually. Open WebUI drops tool filters on import. Keep the connector disabled until you have checked the saved filter, access and forwarded headers.

</details>

<details>
<summary>Strands Agents · check an existing MCP configuration and limit discovery</summary>

[Review the Strands configuration](guides/strands/README.md) to restrict a Strands client to search and schema inspection before attaching a model. Check the visible tools in your application.

</details>

<details>
<summary>Rill · check supported chart intervals before building a dashboard</summary>

[Configure the Rill Analyst connector](guides/rill/README.md) to inspect Hyperliquid chart inputs with Bitpont’s hosted MCP. Use an identified session. The example limits Rill to search and schema inspection.

</details>

<details>
<summary>Jupyter AI · check a GMX candle before using it in a notebook</summary>

[Set up Jupyter AI in a trusted workspace](guides/jupyter-ai/README.md) to check a BTC hourly close through Bitpont’s hosted MCP. Review the privacy notes first. Jupyternaut sends chat and persona IDs even during tool discovery.

</details>

<details>
<summary>MCPorter · find a Base treasury page from the terminal</summary>

[Use the MCPorter configuration and commands](guides/mcporter/README.md) to check Bitpont’s public search permissions, then find the [Safe dashboard for Base](https://www.bitpont.com/treasury/base/multisig-lending/). This lookup uses a separate configuration file and requires no model, wallet or API key.

</details>

<details>
<summary>Goose Desktop · review the hosted connection</summary>

1. Choose **Manual Approval** before adding Bitpont. If it is already connected, check the URL and skip installation.
2. [Review Bitpont in Goose Desktop](https://goose-docs.ai/extension/?url=https%3A%2F%2Fwww.bitpont.com%2Fapi%2Fv1%2Fmcp%3Fcatalog%3Dfull&type=streamable_http&id=bitpont&name=bitpont&description=Explore%20Bitpont%20tools.%20Review%20each%20operation%20before%20use.). Confirm **Streamable HTTP** and `https://www.bitpont.com/api/v1/mcp?catalog=full`. Public searches need no headers or wallet.
3. Require approval for every tool. For discovery alone, allow only `bitpont_findTools` and `bitpont_describeTool`. Bitpont receives the arguments of calls you allow.

> Use only `bitpont_findTools` to find USDC bridge lookups. List the matching tools and stop before dispatch.

[Check the connection on Bitpont](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/)

</details>

<details>
<summary>DeepChat · import a public HTTP connection</summary>

In **Settings → MCP Servers**, check for an existing Bitpont connection. If there is none, add a server and paste the contents of [bitpont-deepchat.json](examples/bitpont-deepchat.json) into the JSON configuration field. Parse the JSON and check that the server uses HTTP, the URL is `https://www.bitpont.com/api/v1/mcp?catalog=full` and authentication is set to **None**. Save it, then enable it when needed. No local command, custom header or wallet is needed.

Try asking for the USDC contract on [Arbitrum](https://www.bitpont.com/bridge/networks/arbitrum/). Inspect `bitpont_read_bridge_tokens` with `bitpont_describeTool` first. If public and read-only, approve one direct call using only the inner `arguments` object below.

```json
{
  "name": "bitpont_read_bridge_tokens",
  "arguments": { "chainId": "evm:42161", "q": "USDC" }
}
```

Check the chain, contract, symbol and decimals together. Report partial coverage and unknown freshness if returned. A token match cannot establish whether a bridge will quote the pair.

</details>

<details>
<summary>AgenticOS · use a custom connection</summary>

In the MCP connection picker, reuse an existing Bitpont server or choose **Custom server**. Use the name `bitpont`, paste `https://www.bitpont.com/api/v1/mcp?catalog=full`, leave credentials empty and choose **Test**. For discovery only, allow `bitpont_findTools` and `bitpont_describeTool`. Leave direct actions disabled.

Ask which inputs `bitpont_read_gmx_markets` accepts and whether it is public. This inspects the tool only. For the actual data, compare the [public Arbitrum snapshot](https://www.bitpont.com/api/v1/read/gmx.markets) with the update times shown on [Bitpont](https://www.bitpont.com/perps/arbitrum/).

</details>

[![Add to Kiro](https://kiro.dev/images/add-to-kiro.svg)](https://kiro.dev/launch/mcp/add?name=bitpont&config=%7B%22url%22%3A%22https%3A%2F%2Fwww.bitpont.com%2Fapi%2Fv1%2Fmcp%3Fcatalog%3Dfull%22%2C%22autoApprove%22%3A%5B%5D%7D)

The Kiro link sets up the same endpoint with no tools set to auto-approve.

### Inspect a tool without calling it

> Use `bitpont_findTools` to search for `bridgeQuote`. Use `bitpont_describeTool` to show the required inputs and permissions for `bitpont_bridgeQuote`. Stop after reading the schema.

Look for `quotes:read` and six inputs, `sourceChain`, `from`, `destinationChain`, `to`, `amount` and `slippageBps`. The two discovery calls inspect the tool without requesting a quote. [Open Bitpont Bridge](https://www.bitpont.com/bridge/) to choose a route and review current terms.

[Browser tool search](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/#field-example) · [API quickstart](https://www.bitpont.com/developers/quickstart/) · [Access and limits](https://www.bitpont.com/developers/free-access/) · [Integration enquiries](https://www.bitpont.com/business/#partner-start)


[Privacy policy](https://www.bitpont.com/privacy/) · [Support](https://www.bitpont.com/contact/)

## More examples

When using an existing SDK client, set the remote Streamable HTTP URL to `https://www.bitpont.com/api/v1/mcp?catalog=full`. Inspect the named capability with `bitpont_describeTool`. Continue only if it is public, read-only and non-destructive. Review each requested operation separately. Check observation times and reject incomplete or stale results.

### Compare Aave USDC reserves with the Vercel AI SDK

In an [AI SDK MCP client](https://ai-sdk.dev/docs/ai-sdk-core/mcp-tools), use `bitpont_read_aave_reserve` with `network` set to `base` or `ethereum`. Compare the USDC contract and the active, paused and frozen flags with [Base](https://www.bitpont.com/earn/base/aave/usdc/) and [Ethereum](https://www.bitpont.com/earn/ethereum/aave/usdc/). A snapshot cannot guarantee withdrawal liquidity.

### Compare the best ask and visible ETH depth with LangChain

In a [LangChain session](https://reference.langchain.com/python/langchain-mcp-adapters/client/MultiServerMCPClient/session), inspect `bitpont_read_hyperliquid_book`. Confirm the market ID for [ETH perpetuals](https://www.bitpont.com/perps/hyperliquid/eth/) before using `kind` set to `perp` and `market` set to `perp:1`. The top ask can cover less than the requested size. Displayed depth excludes fees and cannot guarantee a fill.

### Check mSOL backing with Pydantic AI

In [Pydantic AI](https://pydantic.dev/docs/ai/mcp/client/), inspect `bitpont_read_marinade_state` and check that it accepts an empty argument object. Compare the returned backing and supply with [Marinade on Bitpont](https://www.bitpont.com/earn/solana/marinade/). Backing per token can differ from withdrawal proceeds and the swap price.

### Look up native ETH on Arbitrum and HYPE on HyperEVM

In the [pair lookup](#try-a-read-only-request), keep `from` set to `USDC` and change two fields. Match both token addresses and the network before opening the returned path on Bitpont.com.

| `network` | `to` | Pair to compare |
| --- | --- | --- |
| `arbitrum` | `ETH` | [USDC to native ETH on Arbitrum](https://www.bitpont.com/swap/arbitrum/usdc/eth/) |
| `hyperevm` | `HYPE` | [USDC to native HYPE on HyperEVM](https://www.bitpont.com/swap/hyperevm/usdc/hype/) |

On HyperEVM, a search for HYPE can also return tokens with similar symbols. For native HYPE, check that `to.chainId` is `evm:999` and `to.address` is `0x0000000000000000000000000000000000000000`. Bitpont uses this value as a native asset identifier. Never use it as a transfer destination.

### Find the Eclipse pair by token symbol

In the same MCP request, use `network: "eclipse"`, `from: "ETH"` and `to: "HypUSDC"`. Compare both mint addresses with the [Eclipse swap settings](https://www.bitpont.com/api/v1/agent/discovery/swap-integration?network=eclipse). The [ETH to HypUSDC page](https://www.bitpont.com/swap/eclipse/eth/usdc/) uses a shorter URL slug. Keep the token identifier returned by the API when matching a pair.

### Compare USDC contracts through the hosted server

Inspect `bitpont_read_bridge_tokens` and use the [DeepChat example](#client-setup) to look up USDC on [Arbitrum](https://www.bitpont.com/bridge/networks/arbitrum/). A symbol can match more than one contract. Verify the network, token address and decimals before comparing any routes. Always review the current route and costs on [Bitpont Bridge](https://www.bitpont.com/bridge/).
