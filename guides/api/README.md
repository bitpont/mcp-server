# Connect an AI client to Bitpont

[Browse all 163 GET routes](get.md) · [Download the SDK](https://www.bitpont.com/developers/sdk/) · [Open the request builder](https://www.bitpont.com/developers/api-reference/#api-explorer)

Start with a question you can verify without a wallet. Which network identifier does a bridge token lookup accept? The [hosted MCP guide](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) and the [REST request builder](https://www.bitpont.com/developers/api-reference/?resource=bridge.tokens#api-explorer) show the same input from different clients.

## Choose a client

Use Streamable HTTP at `https://www.bitpont.com/api/v1/mcp`. Reuse an existing connection to that URL. For public discovery, leave credentials and headers empty. Bitpont receives the arguments you approve. A model provider can also process tool results and charge for model use.

| Client | Connect once | Check the connection |
| --- | --- | --- |
| Cursor | Merge the [server entry](../../examples/client.json) into the project's `.cursor/mcp.json` or your personal `~/.cursor/mcp.json`. | Run `cursor-agent mcp list-tools bitpont`. If a project requires approval, review its settings and the exact URL before enabling Bitpont. |
| OpenAI Codex | Use the [Codex CLI instructions](../../README.md#client-setup) or install [Bitpont Networks](https://github.com/bitpont/agent-skills/blob/main/plugins/bitpont-networks/README.md#codex-cli) for token identity checks. | For a manual connection, `codex mcp get bitpont` checks saved settings. Run the discovery prompt below to test a live response. |
| OpenAI Responses API | Copy the [Bitpont tool definition](https://www.bitpont.com/developers/ai-clients/#openai) into the request’s tools array. Keep `require_approval` set to `always`. | Inspect the returned list for the two discovery tools. Review the arguments before approving each call. Model access is separate. |
| GitHub Copilot | Use [VS Code setup](../../README.md#client-setup) or the [Copilot CLI plugin](https://github.com/bitpont/agent-skills/blob/main/plugins/bitpont-networks/README.md#github-copilot-cli). | For a server named `bitpont`, check `/mcp get bitpont` in Copilot CLI. In VS Code, use **MCP: List Servers**. Check tool permissions separately. |
| Gemini CLI | The [Gemini example](https://www.bitpont.com/developers/ai-clients/#gemini) selects Treasury. For the bridge example below, use the unfiltered URL above as `httpUrl` and restart the CLI. | Use `/mcp` to inspect the server. |
| Perplexity | Follow the [Bitpont setup for Perplexity](https://www.bitpont.com/developers/ai-clients/#perplexity) if your client supports remote MCP. | Confirm the server URL and check which tools are enabled. |

For a direct [Copilot CLI connection](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers), set the tool list to `bitpont_searchTools,bitpont_getTool` when you only need discovery. The server may still advertise all three tools.

For a client without remote MCP, [run a lookup on Bitpont.com](https://www.bitpont.com/help/ai-agents/#agent-try). The plugin instructions above use Bitpont’s GitHub repository. Marketplace availability varies by client.

## Inspect a schema without running the operation

> Use only bitpont_searchTools and bitpont_getTool. Search for bridge.tokens and inspect bitpont_read_bridge_tokens. Show the HTTP method, resource ID and required fields. Stop before calling bitpont_callTool.

Expect method `GET`, resource ID `bridge.tokens` and one required field, `chainId`. The search term `q` is optional. The [GET index](get.md#swaps-and-bridges) maps that ID to `/api/v1/read/bridge.tokens`. If the schema changes, check the [current resource contract](https://www.bitpont.com/api/v1/resources) before building a request.

An unfiltered connection normally advertises three tools. Keep `bitpont_callTool` disabled during discovery. It can dispatch operations that change state. A displayed tool list alone does not establish which calls a client will permit. Keep secrets, private account data and wallet details out of the examples.

### OpenAI Agents SDK for Python

To check discovery without a model call, use [MCPServerStreamableHttp with a static filter](https://openai.github.io/openai-agents-python/mcp/#tool-filtering). Set `allowed_tool_names` to `["bitpont_searchTools", "bitpont_getTool"]` in `create_static_tool_filter` and pass the result as `tool_filter`.

1. Call `list_tools()` and check for exactly the two allowed names.
2. Call `bitpont_searchTools` with `{"query":"treasuryTools"}`. Find the exact name `bitpont_treasuryTools`.
3. Call `bitpont_getTool` with `{"name":"bitpont_treasuryTools"}`. Inspect `inputSchema.required`. An empty list means no mandatory input fields. Stop here.

This test reads the schema without running the Treasury operation. The filter controls discovery in the client. Keep the two call names fixed in application code.

## Compare a public response with the schema

Each link below sends one public GET request to Bitpont. Values and availability change. A successful HTTP response can still contain stale or incomplete data.

| Task | Live response | What to check |
| --- | --- | --- |
| Identify a token | [USDC on Arc](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:5042&q=USDC) | Compare `chainId`, `isNative`, address and decimals for each exact symbol match. If `data.isPartial` is true, the result can omit other matches. |
| Browse swaps | [Aptos pairs](https://www.bitpont.com/api/v1/agent/discovery/swap-pairs?network=aptos) | Preserve the order of `from` and `to` and follow `data.nextPage`. A directory row does not establish a current price. |
| Review lending markets | [Five Base Earn results](https://www.bitpont.com/api/v1/read/earn.opportunities?network=base&limit=5) | Stop a current-rate comparison if `state` or `freshness` is `stale`, or if `data.stale` is true. |
| Compare maturities | [Active Ethereum Pendle markets](https://www.bitpont.com/api/v1/read/pendle.markets?network=ethereum&expired=0) | Match the underlying and market addresses, preserve distinct expiries and check `data.nextCursor`. |
| Inspect derivatives | [Arbitrum GMX markets](https://www.bitpont.com/api/v1/read/gmx.markets) | Check `data.network`, market addresses and `observedAt` before using a snapshot. |

## Build with the SDK or REST

Download the JavaScript client with its matching TypeScript declarations from [SDK and agent downloads](https://www.bitpont.com/developers/sdk/). With a server-side `BitpontClient`, use `await client.read('gmx.markets', {})` for the GMX example. The empty object supplies the parameter argument expected by TypeScript. Check [request costs and shared limits](https://www.bitpont.com/developers/free-access/) before polling.

The [OpenAPI document](https://www.bitpont.com/api/v1/openapi.json) describes both GET and POST operations. For function calling, choose just the relevant entries from [Bitpont’s OpenAI function definitions](https://www.bitpont.com/assets/docs/bitpont-openai-tools.json). These are declarations. Your application must validate arguments and execute the permitted requests itself. Check the [full agent schemas](https://www.bitpont.com/assets/docs/bitpont-agent-tools.json) for conditional rules that may be absent from an exported function.
