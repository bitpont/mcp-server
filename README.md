# Bitpont MCP server

Connect to Bitpont over Streamable HTTP or run the local server over standard input and output. To get started, inspect the inputs and permissions for a bridge quote. The local example uses the bundled catalogue and works offline.

Before installing, you can inspect the [three tool schemas on Glama](https://glama.ai/mcp/servers/bitpont/mcp-server). Start with `bitpont_getTool` to see which inputs a quote requires. To compare routes manually, open [Bitpont Bridge](https://www.bitpont.com/bridge/) and use the same assets, networks and amount.

## Connect to the hosted server

[![Add to Kiro](https://kiro.dev/images/add-to-kiro.svg)](https://kiro.dev/launch/mcp/add?name=bitpont&config=%7B%22url%22%3A%22https%3A%2F%2Fwww.bitpont.com%2Fapi%2Fv1%2Fmcp%22%2C%22autoApprove%22%3A%5B%5D%7D)

The link opens Kiro with `https://www.bitpont.com/api/v1/mcp` and no tools set to auto-approve. For other clients, follow the [MCP setup guide](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/). The hosted server receives the inputs you send.

Try this first without a wallet or API key.

> Find `bitpont_bridgeQuote` with `bitpont_searchTools`, then use `bitpont_getTool` to show the required inputs and permissions. Stop before requesting a quote.

[Privacy policy](https://www.bitpont.com/privacy/) · [Support](https://www.bitpont.com/contact/)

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

Use the [connection guide](https://www.bitpont.com/developers/agent-connections/) for hosted MCP, workspace identity and wallet setup. The bundled snapshot is the unmodified [Bitpont download](https://www.bitpont.com/assets/sdk/bitpont-agent-mcp.mjs). A discovered schema describes capabilities at that revision. Live availability can change.

[License](LICENSE) · [Contributing](CONTRIBUTING.md)
