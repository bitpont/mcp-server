# Bitpont MCP server

[Connect to Bitpont.com](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) to find a token, compare swap estimates or check a bridge route in your AI client. The hosted connection works without cloning this repository or installing Node.js.

[Try a lookup in your browser](https://www.bitpont.com/help/ai-agents/#agent-try) · [Check SOL → USDC](https://www.bitpont.com/swap/sol/usdc/) · [Compare bridge routes](https://www.bitpont.com/bridge/)

## Connect to the hosted server

Select **Streamable HTTP**, name the connection `bitpont` and enter this server URL.

```text
https://www.bitpont.com/api/v1/mcp
```

For public discovery, choose **None** if asked for authentication. Leave the authorization header empty. Keep tool approvals on. Check permissions before dispatch because some tools can submit transactions. Never enter private keys or seed phrases.

[Review in VS Code](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522bitpont%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fwww.bitpont.com%252Fapi%252Fv1%252Fmcp%2522%257D) · [Add to Cursor](https://cursor.com/install-mcp?config=eyJ1cmwiOiJodHRwczovL3d3dy5iaXRwb250LmNvbS9hcGkvdjEvbWNwIn0%3D&name=bitpont) · [Add to Replit](https://replit.com/integrations?mcp=eyJkaXNwbGF5TmFtZSI6ImJpdHBvbnQiLCJiYXNlVXJsIjoiaHR0cHM6Ly93d3cuYml0cG9udC5jb20vYXBpL3YxL21jcCJ9)

Check that the server is named `bitpont` and points to `https://www.bitpont.com/api/v1/mcp` before you confirm. Keep individual tool approvals enabled. If the editor does not open, use its project settings below.

In Replit, choose a **personal MCP server**. A saved connection makes tools available to Agent across your projects. Bitpont receives the arguments you send. Review each call to `bitpont_callTool` because it can change state. Start with a search only.

> Use only Bitpont’s `bitpont_searchTools` to find bridge quote tools. List their names and stop. Do not request a quote or call the dispatcher.

### Try a read-only request

Try this prompt in the connected client. The pair lookup needs no wallet or API key.

> Find `spotPairSearch` in Bitpont and inspect its permissions. If it is a public, read-only lookup, find USDC to ETH on Base. Show the network, both token addresses and the pair path. Stop before requesting a quote.

Check the network and token addresses in `data.items`. The `path` field should open [USDC → ETH on Base](https://www.bitpont.com/swap/base/usdc/eth/). Enter an amount on Bitpont to see current prices, minimum received and [fees](https://www.bitpont.com/fees/). A pair match alone says nothing about price or available liquidity.

<details>
<summary>Check the exact arguments for the Base lookup</summary>

Use `bitpont_searchTools` to find the tool and `bitpont_getTool` to inspect `bitpont_spotPairSearch`. Keep approval enabled for `bitpont_callTool`, which can also perform other actions. For this lookup, check that its arguments match the following object.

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

## Client setup

Use an existing connection if it already points to the server URL above. If an installer asks for OAuth for this public lookup, use the manual Streamable HTTP setup.

<details>
<summary>VS Code · use GitHub Copilot</summary>

For personal use, run **Chat: Open Customizations** in a Copilot session and choose **MCP Servers → Add Server**. Select HTTP, enter the endpoint above and choose **Global → Copilot Global**.

For a shared project, review the workspace first. Merge this entry into `.mcp.json` at the workspace root, keeping other servers intact.

```json
{
  "mcpServers": {
    "bitpont": {
      "type": "http",
      "url": "https://www.bitpont.com/api/v1/mcp",
      "tools": ["bitpont_searchTools", "bitpont_getTool", "bitpont_callTool"]
    }
  }
}
```

The list selects the three hosted tools. Keep approval enabled for dispatch. To inspect schemas only, remove `bitpont_callTool`. Use **MCP: List Servers** in the intended session and [try the pair lookup](#try-a-read-only-request) with dispatch enabled. See the [VS Code configuration reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) for destination and trust settings.

</details>

<details>
<summary>Codex CLI · add to your user configuration</summary>

Run these commands in your terminal.

```sh
codex mcp add bitpont --url https://www.bitpont.com/api/v1/mcp
codex mcp get bitpont
```

Check for `transport: streamable_http` and the URL above. This checks the saved settings. Try the lookup below to confirm that tools respond. To remove this entry, run `codex mcp remove bitpont`.

</details>

<details>
<summary>Claude Code · add for this project only</summary>

From your project directory, run these commands.

```sh
claude mcp add --transport http --scope local bitpont https://www.bitpont.com/api/v1/mcp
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
    "bitpont": { "url": "https://www.bitpont.com/api/v1/mcp" }
  }
}
```

</details>

<details>
<summary>Open WebUI · review a disabled MCP connection before enabling it</summary>

[Import Bitpont in a private workspace](guides/open-webui/README.md) and set the two discovery tools manually. Open WebUI drops tool filters on import. Keep the connector disabled until you have checked the saved filter, access and forwarded headers.

</details>

<details>
<summary>Strands Agents · check an existing MCP configuration and limit discovery</summary>

[Check your Strands project for an existing connection](guides/strands/README.md), then list only Bitpont’s search and schema tools. The Python example needs no model, AWS account, wallet or API key. The filter applies to the Strands client.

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
2. [Review Bitpont in Goose Desktop](https://goose-docs.ai/extension/?url=https%3A%2F%2Fwww.bitpont.com%2Fapi%2Fv1%2Fmcp&type=streamable_http&id=bitpont&name=bitpont&description=Compare%20swap%20and%20bridge%20quotes.%20Review%20dispatch%20before%20use.). Confirm **Streamable HTTP** and `https://www.bitpont.com/api/v1/mcp`. Public searches need no headers or wallet.
3. Set `bitpont_callTool` to **Ask Before** in tool permissions. It can change state. For discovery alone, choose **Never Allow** for that tool. Bitpont receives the arguments of calls you allow.

> Use only `bitpont_searchTools` to find USDC bridge lookups. List the matching tools and stop before dispatch.

[Check the connection on Bitpont](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/)

</details>

<details>
<summary>DeepChat · import a public HTTP connection</summary>

In **Settings → MCP Servers**, check for an existing Bitpont connection. If there is none, add a server and paste the contents of [bitpont-deepchat.json](examples/bitpont-deepchat.json) into the JSON configuration field. Parse the JSON and check that the server uses HTTP, the URL is `https://www.bitpont.com/api/v1/mcp` and authentication is set to **None**. Save it, then enable it when needed. No local command, custom header or wallet is needed.

Try asking for the USDC contract on [Arbitrum](https://www.bitpont.com/bridge/networks/arbitrum/). Inspect `bitpont_read_bridge_tokens` with `bitpont_getTool` first. Only if the operation is public and read-only, approve a single `bitpont_callTool` request with this payload.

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

In the MCP connection picker, reuse an existing Bitpont server or choose **Custom server**. Use the name `bitpont`, paste `https://www.bitpont.com/api/v1/mcp`, leave credentials empty and choose **Test**. For discovery only, allow `bitpont_searchTools` and `bitpont_getTool`. The separate dispatcher `bitpont_callTool` can invoke other operations. Keep it off an unattended allowlist.

Ask which inputs `bitpont_read_gmx_markets` accepts and whether it is public. This inspects the tool only. For the actual data, compare the [public Arbitrum snapshot](https://www.bitpont.com/api/v1/read/gmx.markets) with the update times shown on [Bitpont](https://www.bitpont.com/perps/arbitrum/).

</details>

[![Add to Kiro](https://kiro.dev/images/add-to-kiro.svg)](https://kiro.dev/launch/mcp/add?name=bitpont&config=%7B%22url%22%3A%22https%3A%2F%2Fwww.bitpont.com%2Fapi%2Fv1%2Fmcp%22%2C%22autoApprove%22%3A%5B%5D%7D)

The Kiro link sets up the same endpoint with no tools set to auto-approve.

### Inspect a tool without calling it

> Use `bitpont_searchTools` to search for `bridgeQuote`. Use `bitpont_getTool` to show the required inputs and permissions for `bitpont_bridgeQuote`. Stop after reading the schema.

Look for `quotes:read` and six inputs, `sourceChain`, `from`, `destinationChain`, `to`, `amount` and `slippageBps`. The two discovery calls inspect the tool without requesting a quote. [Open Bitpont Bridge](https://www.bitpont.com/bridge/) to choose a route and review current terms.

[Browser tool search](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/#field-example) · [API quickstart](https://www.bitpont.com/developers/quickstart/) · [Access and limits](https://www.bitpont.com/developers/free-access/) · [Integration enquiries](https://www.bitpont.com/business/#partner-start)

[Privacy policy](https://www.bitpont.com/privacy/) · [Support](https://www.bitpont.com/contact/) · [Tool schemas on Glama](https://glama.ai/mcp/servers/bitpont/mcp-server)

## More examples

<details>
<summary>Market data, token lookups and bridge examples with hosted Bitpont MCP</summary>

### Compare Aave USDC reserves with the Vercel AI SDK

Use the [server-side example](guides/ai-sdk/aave-usdc.mjs) to display available reserve liquidity and the active, paused and frozen flags for [Base](https://www.bitpont.com/earn/base/aave/usdc/) and [Ethereum](https://www.bitpont.com/earn/ethereum/aave/usdc/). It reads the hosted MCP server without a model, wallet, API key or OAuth sign-in.

[Download aave-usdc.mjs](https://raw.githubusercontent.com/bitpont/mcp-server/main/guides/ai-sdk/aave-usdc.mjs) into a new directory. With Node.js 24, run the following there.

```sh
npm install --prefix . --ignore-scripts --save-exact @ai-sdk/mcp@2.0.119
node aave-usdc.mjs --live
```

Already have an [AI SDK MCP client](https://ai-sdk.dev/docs/ai-sdk-core/mcp-tools) connected to Bitpont? Import `inspectReserves` from the example and call `await inspectReserves(client)` to reuse it. Keep the dispatcher private to the function. It checks the public read permissions and only requests `aave.reserve` for the two fixed networks.

Each row includes its own observation time. The example verifies the [USDC contract](https://developers.circle.com/stablecoins/usdc-contract-addresses) and converts six-decimal amounts using strings. Compare the output with the [Ethereum API response](https://www.bitpont.com/api/v1/read/aave.reserve?network=ethereum). Reserve liquidity changes over time and cannot establish how much a wallet can withdraw. On HTTP 429, stop and follow [Bitpont’s request limits](https://www.bitpont.com/developers/free-access/).

### Compare the best ask and visible ETH depth with LangChain

The [Python example](guides/langchain/eth_book.py) checks whether the displayed asks cover a chosen ETH amount in one [Hyperliquid ETH perpetual book](https://www.bitpont.com/perps/hyperliquid/eth/). It compares the best ask with the volume-weighted price across the asks needed to cover your chosen size. The amount stays on your computer. The example uses Bitpont’s hosted MCP server without a model, API key, OAuth or wallet.

[Save eth_book.py](https://raw.githubusercontent.com/bitpont/mcp-server/main/guides/langchain/eth_book.py) in a new directory and review it. With [uv](https://docs.astral.sh/uv/guides/scripts/), one command installs the declared dependencies in an isolated environment and checks the book. Omit `--size` to use the 500 ETH example.

```sh
uv run --python 3.12 eth_book.py --live --size 25
```

<details>
<summary>Use Python 3.12 and pip instead</summary>

On Windows, use `.venv\Scripts\python.exe` for the last two commands.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install langchain-mcp-adapters==0.3.2 mcp==1.30.0 "httpx[socks]==0.29.0"
.venv/bin/python eth_book.py --live --size 25
```

</details>

Already have a [LangChain session](https://reference.langchain.com/python/langchain-mcp-adapters/client/MultiServerMCPClient/session) connected to Bitpont? Reuse it with `await inspect_book(session, "25")`. The helper checks the tool’s public read permissions and only requests `hyperliquid.book` for the [native ETH market](https://www.bitpont.com/api/v1/read/hyperliquid.directory?q=ETH&kind=perp) (`perp:1`). Keep the dispatcher private to the helper.

The script checks up to 20 levels per side. It rejects a venue timestamp more than 30 seconds behind Bitpont’s observation. If visible asks fall short, `weightedAskUSD` is `null`. The [public API](https://www.bitpont.com/api/v1/read/hyperliquid.book?kind=perp&market=perp%3A1) returns a new snapshot each time. This calculation excludes fees and cannot guarantee a fill. On HTTP 429, stop and follow [Bitpont’s request limits](https://www.bitpont.com/developers/free-access/).

### Check mSOL backing with Pydantic AI

Use [Bitpont’s Marinade page](https://www.bitpont.com/earn/solana/marinade/) alongside a local portfolio display. The [Python example](guides/pydantic-ai/msol_backing.py) reads one public snapshot over MCP and calculates how much SOL backs a sample amount of mSOL. The amount stays local. No model, API key, wallet or OAuth is needed.

[Save msol_backing.py](https://raw.githubusercontent.com/bitpont/mcp-server/main/guides/pydantic-ai/msol_backing.py) in a new directory and review it. Run it with [uv](https://docs.astral.sh/uv/guides/scripts/), which installs the declared dependencies in an isolated environment. The default amount is 1 mSOL.

```sh
uv run --python 3.12 msol_backing.py --live --msol 2.5
```

Already connected through [Pydantic AI’s MCPToolset](https://pydantic.dev/docs/ai/mcp/client/)? Reuse the trusted Bitpont connection with `await inspect_backing(toolset, "2.5")`. Keep the dispatcher private to the helper. It checks read permissions, the [program address](https://docs.marinade.finance/developers/contract-addresses/) and the [mSOL mint](https://docs.marinade.finance/marinade-protocol/protocol-overview/marinade-liquid/msol-token/). It rejects a paused program and observations over two minutes old.

Compare `grossBackingSOL` with the [public API](https://www.bitpont.com/api/v1/read/marinade.state). Multiply the amount by `backing`, divide by `supply` and round down to the nearest lamport. The result excludes fees. Swap prices and withdrawal proceeds can differ. On HTTP 429, stop and follow [Bitpont’s request limits](https://www.bitpont.com/developers/free-access/).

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

The bridge token example checks the public tool’s permissions before looking up USDC over MCP. Use `--live --api` for one public HTTP GET instead. Both paths use the same matching rules. It needs Node.js 24 and no wallet, API key or dependencies. Run one command at a time from this checkout.

```sh
node examples/bridge-usdc.mjs                            # Synthetic example, offline
node examples/bridge-usdc.mjs --list                     # Network IDs and direct links, offline
node examples/bridge-usdc.mjs --live                     # Arbitrum
node examples/bridge-usdc.mjs --live --chain evm:5042    # Arc
node examples/bridge-usdc.mjs --live --chain evm:9745    # Plasma
node examples/bridge-usdc.mjs --live --api --chain evm:97477  # Doma via HTTP
```

**Check the contract before choosing a token.** The `matches` list includes every exact ticker match. On [Arc](https://www.bitpont.com/bridge/networks/evm-5042/), for example, different assets can use the USDC ticker. The [native gas balance uses 18 decimals and the ERC-20 interface uses six](https://docs.arc.io/arc/references/contract-addresses). To inspect the raw records, open the [Bitpont API lookup](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm%3A5042&q=USDC).

Live MCP and HTTP results include `circleReference` for Arbitrum, Arc, Codex, HyperEVM, Plasma, World Chain and X Layer. The example uses a local copy of [Circle’s mainnet USDC addresses](https://developers.circle.com/stablecoins/usdc-contract-addresses) checked on 19 December 2026. Recheck the issuer source before production use.

| Result | Meaning |
| --- | --- |
| `matched` | On the requested chain, the listed address was returned as USDC with six decimals and `isNative: false` for the ERC-20 interface. |
| `metadata-mismatch` | At least one row at that address has inconsistent metadata. Stop and investigate. |
| `not-returned` | The response omitted that address. Never substitute another ticker match. |
| `circleReference: null` | The example is offline or has no reference for this network. |

The comparison does not query Circle at runtime or verify current liquidity. A partial response may omit tokens. Unknown freshness means the observation time is unconfirmed.

Try the [Doma API lookup](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm%3A97477&q=USDC). If only `USDC.e` appears, the example lists it under `otherSymbols` and leaves `matches` empty. An empty list means no exact match was returned in this response. Never substitute a similar symbol automatically.

Use `--list` to choose one of 19 bridge networks. Each entry includes an `apiUrl` for the public lookup and a `networkUrl` for manual review. Network names follow Bitpont’s catalog. Check the chain ID and contract against the asset issuer before using either.

Open [Arbitrum](https://www.bitpont.com/bridge/networks/arbitrum/), [Arc](https://www.bitpont.com/bridge/networks/evm-5042/) or [Plasma](https://www.bitpont.com/bridge/networks/evm-9745/) on Bitpont to check a route. The lookup does not request a quote or start a transfer.

### Find the Bitpont page for a USDC bridge

A wallet can show a direct link after checking the route's direction and both USDC contracts. For example, [open Arbitrum to World Chain](https://www.bitpont.com/bridge/arbitrum/usdc/evm-480/usdc/) or find the same page programmatically with either command.

```sh
node examples/bridge-usdc.mjs --live --route evm:42161 evm:480
node examples/bridge-usdc.mjs --live --api --route evm:42161 evm:480
```

The first command connects to the [hosted Bitpont MCP server](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) at `https://www.bitpont.com/api/v1/mcp`. It checks that `bitpont_bridgeRouteSearch` is public and read-only before calling it. The second sends one HTTP POST to `https://www.bitpont.com/api/v1/agent/research/bridge-routes`. Both accept two different networks from the seven with Circle references above.

Use `routeUrl` only when `status` is `listed`. The example requires one complete result with the expected chains, contracts, symbols, decimals and Bitpont path. No match returns `not-returned` and a null URL. Inconsistent or ambiguous responses stop the lookup. The catalog can have unknown freshness. Open the page to request a current estimate. Neither command requests a quote, connects a wallet or starts a transfer.

For other destinations from Arbitrum, replace the last argument with `evm:5042` for [Arc](https://www.bitpont.com/bridge/arbitrum/usdc/evm-5042/usdc/), `evm:81224` for [Codex](https://www.bitpont.com/bridge/arbitrum/usdc/evm-81224/usdc/), `evm:999` for [HyperEVM](https://www.bitpont.com/bridge/arbitrum/usdc/evm-999/usdc/) or `evm:196` for [X Layer](https://www.bitpont.com/bridge/arbitrum/usdc/evm-196/usdc/).

</details>

## Local compatibility

For clients that only support stdio, the local adapter can inspect bundled tool descriptions offline. Live requests still use the Bitpont API by default. The `--live` option refreshes the catalogue. It does not control whether an individual tool can make a network request.

<details>
<summary>Local setup, schema checks and catalogue options</summary>

## Inspect a tool locally

With Node.js 24 or newer, run these commands from a checkout.

```sh
node examples/inspect.mjs
node --test
```

Look for `bitpont_bridgeQuote`, its `quotes:read` scope and the required source and destination chains. The [example](examples/inspect.mjs) starts the server, initializes an MCP session, searches and retrieves the exact schema. It stops before requesting a quote.

## Compare quote inputs by network

Run the [offline input comparison](examples/quote-inputs.mjs) from a checkout. It sends only initialization and schema requests to the bundled server. It takes no wallet, token address or amount.

```sh
node examples/quote-inputs.mjs adapter arbitrum tron
node examples/quote-inputs.mjs arc eclipse hyperevm plasma
node examples/quote-inputs.mjs --swaps
node examples/quote-inputs.mjs tokens routes bridge
```

For a token with six decimals, the same quantity has two representations. Read the selected tool's `amount` description before converting.

| Tool | Amount for 1.25 tokens | Public address input |
| --- | --- | --- |
| `bitpont_swapNetworkQuote` (adapter) | `"1.25"` | Include `wallet` on EVM and Aptos even though the shared schema lists it as optional. |
| `bitpont_quoteArbitrumSwap` | `"1250000"` | Requires `wallet`. |
| `bitpont_tronQuote` | `"1250000"` | No wallet field. Preserve address case. |
| `bitpont_aptosQuote` | `"1250000"` | Requires `owner`. |

Use `--swaps` to see all 26 network-specific quote schemas in this snapshot. Each uses integer base units. Look up the exact token and its decimals on the selected network before converting. Changing the tool can change the input names as well as the units.

For a bridge, `tokens` looks up the schema for discovery by chain ID, such as `evm:988` for Stable. The `routes` schema uses source and destination network filters. The `bridge` schema describes a direct deBridge quote. A catalogue entry alone cannot confirm a live route, provider or fee. See the [network identifiers](https://github.com/bitpont/integrations/blob/main/docs/network-reference.md#network-identifiers).

## Check the tool list before connecting a client

If a client limits how many tools it can load or rejects a schema, compare the catalogue sizes with the [offline report](examples/catalogue-report.mjs).

```sh
node examples/catalogue-report.mjs
node examples/catalogue-report.mjs --product bridge
node examples/catalogue-report.mjs --full
```

Start with the three default tools when the client has a small context window. Search by task and inspect a single tool with `bitpont_getTool` before using it. For example, `bitpont_executionNext` requires exactly one of `requestId` or `executionId`. The detailed contract preserves this rule even when the initial tool list omits the top-level `oneOf`.

The report only initializes the bundled server and requests `tools/list`. It counts UTF-8 bytes in the serialized tool array and checks for duplicate names, non-object inputs and top-level `oneOf`, `anyOf` or `allOf`. It exits with 1 for findings or 2 for an incomplete check. Token counts and client acceptance depend on the client. The hosted server can differ from this snapshot.

## Configure a local client

Use the [sample configuration](examples/client.json) in clients that support `mcpServers`. Replace the path with the absolute path to the downloaded file. On Windows, forward slashes work in JSON paths such as `C:/tools/bitpont-agent-mcp.mjs`.

```json
{
  "mcpServers": {
    "bitpont": {
      "command": "node",
      "args": ["/absolute/path/to/bitpont-agent-mcp.mjs"]
    }
  }
}
```

Try this prompt in the connected client.

> Find the exact bridgeQuote tool and list its required inputs and scope. Stop after inspecting its schema.

The default catalogue exposes search, schema lookup and dispatch. **Local stdio does not make live tool calls offline.** Dispatch can contact Bitpont and perform operations. Review tool permissions and keep user approval enabled in your client. Start without keys, workspace secrets or wallet modules. A public tool can still send submitted inputs to the API.

## Choose a catalogue

| Command | Behavior |
| --- | --- |
| `node bitpont-agent-mcp.mjs` | Start compact discovery with the bundled catalogue. |
| `node bitpont-agent-mcp.mjs --product bridge` | Limit the listed catalogue to bridge tools. |
| `node bitpont-agent-mcp.mjs --live` | Load catalogue metadata from Bitpont over the network. |
| `node bitpont-agent-mcp.mjs --help` | Print all supported flags and product IDs. |

Use the [connection guide](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) for hosted MCP, workspace identity and wallet setup. The bundled snapshot is the unmodified [Bitpont download](https://www.bitpont.com/assets/sdk/bitpont-agent-mcp.mjs). A discovered schema describes capabilities at that revision. Live availability can change.

</details>

[License](LICENSE) · [Contributing](CONTRIBUTING.md)
