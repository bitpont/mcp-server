# Bitpont MCP server

[Connect an AI agent to Bitpont.com](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) to look up markets, inspect bridge routes and request swap estimates. The hosted connection works without a local server.

## Connect to the hosted server

Choose **Streamable HTTP** in your MCP client. Name the server `bitpont` and paste this URL.

```text
https://www.bitpont.com/api/v1/mcp
```

For clients that accept a remote URL in `mcpServers`, use this configuration.

```json
{
  "mcpServers": {
    "bitpont": { "url": "https://www.bitpont.com/api/v1/mcp" }
  }
}
```

[![Add to Kiro](https://kiro.dev/images/add-to-kiro.svg)](https://kiro.dev/launch/mcp/add?name=bitpont&config=%7B%22url%22%3A%22https%3A%2F%2Fwww.bitpont.com%2Fapi%2Fv1%2Fmcp%22%2C%22autoApprove%22%3A%5B%5D%7D)

The Kiro link sets up the same endpoint with no tools set to auto-approve.

### Try a read-only request

Try this prompt in the connected client. The pair lookup needs no wallet or API key.

> Find `spotPairSearch` in Bitpont and inspect its permissions. If it is a public, read-only lookup, find USDC to ETH on Base. Show the network, both token addresses and the pair path. Stop before requesting a quote.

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

Check the response state and look in `data.items` for the network, token addresses and `path`. Compare the result with [the same request in your browser](https://www.bitpont.com/help/ai-agents/#agent-try). The path [opens USDC to ETH on Bitpont](https://www.bitpont.com/swap/base/usdc/eth/). Enter an amount there for a current estimate. The directory lookup alone cannot establish the price or available liquidity.

### Compare USDC contracts through the hosted server

The [bridge token example](examples/bridge-usdc.mjs) checks the public tool’s permissions before looking up USDC. It needs Node.js 24 and no wallet, API key or dependencies. Run one command at a time from this checkout.

```sh
node examples/bridge-usdc.mjs                            # Synthetic example, offline
node examples/bridge-usdc.mjs --live                     # Arbitrum
node examples/bridge-usdc.mjs --live --chain evm:5042    # Arc
node examples/bridge-usdc.mjs --live --chain evm:9745    # Plasma
```

Compare the address, decimals and native flag of each exact symbol match. For example, on Arc the native USDC balance uses 18 decimals and its ERC-20 interface uses six. A partial response may omit tokens. Unknown freshness means the observation time is unconfirmed.

Open [Arbitrum](https://www.bitpont.com/bridge/networks/arbitrum/), [Arc](https://www.bitpont.com/bridge/networks/evm-5042/) or [Plasma](https://www.bitpont.com/bridge/networks/evm-9745/) on Bitpont to check a route. The lookup does not request a quote or start a transfer.

### Inspect a tool without calling it

> Use `bitpont_searchTools` to search for `bridgeQuote`. Use `bitpont_getTool` to show the required inputs and permissions for `bitpont_bridgeQuote`. Stop after reading the schema.

Look for `quotes:read` and six inputs, `sourceChain`, `from`, `destinationChain`, `to`, `amount` and `slippageBps`. The two discovery calls inspect the tool without requesting a quote. [Open Bitpont Bridge](https://www.bitpont.com/bridge/) to choose a route and review current terms.

The hosted server receives the inputs you send. Keep private keys and seed phrases out of prompts and client configuration.

[Browser tool search](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/#field-example) · [API quickstart](https://www.bitpont.com/developers/quickstart/) · [Access and limits](https://www.bitpont.com/developers/free-access/) · [Integration enquiries](https://www.bitpont.com/business/#partner-start)

[Privacy policy](https://www.bitpont.com/privacy/) · [Support](https://www.bitpont.com/contact/) · [Tool schemas on Glama](https://glama.ai/mcp/servers/bitpont/mcp-server)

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

| Bundled catalogue in 1.36.0 | Tools | JSON bytes |
| --- | ---: | ---: |
| Compact | 3 | 1,645 |
| Bridge | 111 | 254,182 |
| Full | 1,253 | 2,094,196 |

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

[License](LICENSE) · [Contributing](CONTRIBUTING.md)
