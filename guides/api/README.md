# Connect an AI client to Bitpont

[Browse all 163 GET routes](get.md) · [Download the SDK](https://www.bitpont.com/developers/sdk/) · [Open the request builder](https://www.bitpont.com/developers/api-reference/#api-explorer)

Start with a question you can verify without a wallet. Which network identifier does a bridge token lookup accept? The [hosted MCP guide](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) and the [REST request builder](https://www.bitpont.com/developers/api-reference/?resource=bridge.tokens#api-explorer) show the same input from different clients.

## Download connection settings

[Get the nine settings files](https://raw.githubusercontent.com/bitpont/integrations/0081452a77668cb55350e5a5ef96dc02a74058e4/examples/agent-connections/Bitpont-Agent-Connections.zip) or [review each template on GitHub](https://github.com/bitpont/integrations/tree/0081452a77668cb55350e5a5ef96dc02a74058e4/examples/agent-connections). The ZIP contains six client configurations, three model API fragments, the guide and the integration license. To verify the download, compare its SHA-256 with `0c728d34207c317220cefa043d4cf1bec69a51a61960489df3464d3ba29048aa`.

Merge only the settings for your client. Save the original configuration first. If you use Claude Code and GitHub Copilot in the same project, both may read the same `.mcp.json`. Check the tools visible in each client before using the connection. For discovery, disable `bitpont_callTool`. If you cannot limit calls or review their arguments, use the browser lookup below.

## Choose a client

The ZIP includes two types of Streamable HTTP settings.

- **Full catalogue.** Claude Code, Cursor and Grok Build use `https://www.bitpont.com/api/v1/mcp?catalog=full` for all 1,253 named tools. Review permissions before allowing any calls.
- **Discovery only.** Codex, Copilot, Gemini CLI and the three model API fragments use `https://www.bitpont.com/api/v1/mcp?catalog=compact`. Keep the two-tool allowlist. The compact URL alone still exposes the dispatcher.

Update an existing connection in place and preserve its permissions. For public discovery, leave credentials and headers empty. Bitpont receives the arguments you approve. A model provider can also process tool results and charge for model use.

| Client | Connect once | Check the connection |
| --- | --- | --- |
| ChatGPT | Check [connector availability and setup](https://www.bitpont.com/ai/chatgpt/) for your workspace. | Use the discovery prompt below only if the connection is available. |
| Anthropic Claude Code | Review the [HTTP settings](https://raw.githubusercontent.com/bitpont/integrations/0081452a77668cb55350e5a5ef96dc02a74058e4/examples/agent-connections/claude-code.json) or use the [project-local CLI setup](../../README.md#client-setup). | Inspect the server in `/mcp`. The client file sets no tool filter. |
| Claude Messages API | Add both arrays in the [request fragment](https://raw.githubusercontent.com/bitpont/integrations/0081452a77668cb55350e5a5ef96dc02a74058e4/examples/agent-connections/claude-messages.json) to a supported request with the [MCP beta header](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector). | Keep the default disabled and allow only the two discovery tools. |
| Grok Build | Merge [the server settings](https://raw.githubusercontent.com/bitpont/integrations/0081452a77668cb55350e5a5ef96dc02a74058e4/examples/agent-connections/grok-build.toml) into `~/.grok/config.toml` for the terminal. | Use `grok mcp doctor bitpont`. Review tool permissions separately. |
| Grok Responses API | Use the [Grok fragment](https://raw.githubusercontent.com/bitpont/integrations/0081452a77668cb55350e5a5ef96dc02a74058e4/examples/agent-connections/grok-responses.json) with a nonempty tool list. | [Grok](https://docs.grok.com/developers/tools/remote-mcp) does not support OpenAI's `require_approval`. Review the request in your application first. |
| Cursor | Merge the [server entry](../../examples/client.json) into the project's `.cursor/mcp.json` or your personal `~/.cursor/mcp.json`. | Run `cursor-agent mcp list-tools bitpont`. If a project requires approval, review its settings and the exact URL before enabling Bitpont. |
| OpenAI Codex | Use the [Codex CLI instructions](../../README.md#client-setup) or install [Bitpont Networks](https://github.com/bitpont/agent-skills/blob/main/plugins/bitpont-networks/README.md#codex-cli) for token identity checks. | For a manual connection, `codex mcp get bitpont` checks saved settings. The ZIP limits discovery to two tools. The manual CLI setup requests the full catalogue. |
| OpenAI Responses API | Copy the [Bitpont tool definition](https://www.bitpont.com/developers/ai-clients/#openai) into the request’s tools array. Keep `require_approval` set to `always`. | Inspect the returned list for the two discovery tools. Review the arguments before approving each call. Model access is separate. |
| GitHub Copilot | Use [VS Code setup](../../README.md#client-setup) or the [Copilot CLI plugin](https://github.com/bitpont/agent-skills/blob/main/plugins/bitpont-networks/README.md#github-copilot-cli). | For a server named `bitpont`, check `/mcp get bitpont` in Copilot CLI. In VS Code, use **MCP: List Servers**. Check tool permissions separately. |
| Gemini CLI | The [Gemini example](https://www.bitpont.com/developers/ai-clients/#gemini) selects Treasury. For the bridge example below, use the compact URL and the two-tool filter from `gemini-cli.json` in the ZIP. | Use `/mcp` to inspect the server. |
| Perplexity | Follow the [Bitpont setup for Perplexity](https://www.bitpont.com/developers/ai-clients/#perplexity) if your client supports remote MCP. | Confirm the server URL and check which tools are enabled. |

For a direct [Copilot CLI connection](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers), set the tool list to `bitpont_searchTools,bitpont_getTool` when you only need discovery. The server can also advertise the dispatcher and direct operations. Keep both out of a discovery-only allowlist.

For a client without remote MCP, [run a lookup on Bitpont.com](https://www.bitpont.com/help/ai-agents/#agent-try). The plugin instructions above use Bitpont’s GitHub repository. Marketplace availability varies by client.

## Inspect a schema without running the operation

> Use only bitpont_searchTools and bitpont_getTool. Search for bridge.tokens and inspect bitpont_read_bridge_tokens. Show the HTTP method, resource ID and required fields. Stop before calling bitpont_callTool.

Expect method `GET`, resource ID `bridge.tokens` and one required field, `chainId`. The search term `q` is optional. The [GET index](get.md#swaps-and-bridges) maps that ID to `/api/v1/read/bridge.tokens`. If the schema changes, check the [current resource contract](https://www.bitpont.com/api/v1/resources) before building a request.

Follow each `nextCursor` by passing it as `params.cursor` on the next `tools/list` request. These examples use compact mode. With the full URL use `bitpont_findTools` and `bitpont_describeTool` instead. A capability such as `bitpont_read_bridge_tokens` can be available through `bitpont_getTool` even if it is absent from the direct tool list. If discovery is unavailable, check the [current resource contract](https://www.bitpont.com/api/v1/resources). Keep `bitpont_callTool` and direct operations disabled during discovery. Keep secrets, private account data and wallet details out of the examples.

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

## Find a product or download a schema

[Browse the 13 product guides](https://github.com/bitpont/integrations/tree/main/examples/agent-connections#product-guides) or read the [product catalog](https://www.bitpont.com/assets/docs/bitpont-agent-products.json) for the action names, resource IDs, workspaces and product-specific connections. A product profile can change the tool list. Check its permissions separately before enabling it.

- Use the [OpenAPI document](https://www.bitpont.com/assets/docs/bitpont-openapi.json) or [Postman collection](https://www.bitpont.com/assets/docs/bitpont-postman.json) to inspect GET and POST operations. Keep credentials out of exported collections.
- Start with the [agent handbook](https://www.bitpont.com/assets/docs/bitpont-agent-handbook.md) or [agent starter kit](https://www.bitpont.com/assets/sdk/bitpont-agent-kit.zip) for worked examples. The hosted connection does not require either download.
- For an agent that speaks A2A, inspect the [Bridge Directory agent card](https://www.bitpont.com/.well-known/agent-card.json) and [try the lookup example](https://www.bitpont.com/developers/quickstart/#bridge-agent) to find a saved pair URL.

## Build with the SDK or REST

Download the JavaScript client with its matching TypeScript declarations from [SDK and agent downloads](https://www.bitpont.com/developers/sdk/). With a server-side `BitpontClient`, use `await client.read('gmx.markets', {})` for the GMX example. The empty object supplies the parameter argument expected by TypeScript. Check [request costs and shared limits](https://www.bitpont.com/developers/free-access/) before polling.

For function calling, choose just the relevant entries from [Bitpont’s OpenAI function definitions](https://www.bitpont.com/assets/docs/bitpont-openai-tools.json). These are declarations. Your application must validate arguments and execute the permitted requests itself. Check the [full agent schemas](https://www.bitpont.com/assets/docs/bitpont-agent-tools.json) for conditional rules that may be absent from an exported function.
