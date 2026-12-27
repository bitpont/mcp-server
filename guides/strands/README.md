# Add Bitpont discovery to a Strands project

Use [Strands Agents for Python](https://strandsagents.com/docs/user-guide/sdk/tools/mcp-tools/) to inspect [Bitpont’s hosted MCP server](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) over Streamable HTTP. No Bitpont key or wallet is needed for discovery.

## Check the connection

1. Inspect your existing server configuration for `bitpont`, aliases and bridges pointing to `https://www.bitpont.com/api/v1/mcp?catalog=compact`. Resolve variable references and reuse an existing connection if present.
2. Review [bitpont-strands.json](bitpont-strands.json). If needed, add the single `bitpont` object to the existing `mcpServers` map in your trusted Strands configuration. Preserve the tool filters and any other servers. Keep configuration files outside automatically loaded workspace directories.
3. In the application, use the Strands MCP client's JSON server loader with that configuration. Check the tools exposed to your agent before attaching a model. Expect only `bitpont_searchTools` and `bitpont_getTool` from Bitpont. Stop if the list is incomplete or contains the dispatcher.

[Strands 1.70.0 compiles JSON allowlists as regular expressions](https://github.com/strands-agents/harness-sdk/blob/python/v1.70.0/strands-py/src/strands/tools/mcp/mcp_client.py#L3095-L3123). Both anchors matter. They prevent a longer tool name with the same prefix from matching. The filter applies inside Strands. Direct calls and other clients may have broader permissions.

## Inspect a schema

Before comparing [Ethereum Pendle maturities](https://www.bitpont.com/earn/pendle/markets/ethereum/), try this prompt.

> Use bitpont_getTool for bitpont_read_pendle_markets. Show the supported networks and the pagination field. Stop after inspecting the schema.

Bitpont receives the requests you make. Keep approvals enabled and omit customer records, credentials and wallet details. Review your model provider's tracing settings and charges separately.
