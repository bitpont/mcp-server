# Add Bitpont discovery to a Strands project

Use [Strands Agents for Python](https://strandsagents.com/docs/user-guide/sdk/tools/mcp-tools/) to check the discovery tools visible to your application before attaching a model. This example connects to [Bitpont’s hosted MCP server](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) over Streamable HTTP. You can list the tools without a model, API key, AWS account or wallet.

## Check for an existing connection

Keep these files together outside automatically loaded configuration directories. Review [bitpont-strands.json](bitpont-strands.json). For an existing Strands JSON configuration, run the following in this folder with [uv](https://docs.astral.sh/uv/guides/scripts/), replacing the path.

```sh
uv run --python 3.12 check_discovery.py --existing /path/to/servers.json
```

The check reads literal server names and URLs locally. It never loads another configuration into the SDK, runs a command from it, or sends it to Bitpont. It stops on an existing Bitpont entry, duplicate JSON keys or a URL variable that requires manual review. Check other configuration sources and proxies yourself. Reuse an existing connection to `https://www.bitpont.com/api/v1/mcp`. The first uv run can download dependencies.

## Verify the tool list

Run the offline tests first. The second command explicitly opts into one hosted discovery session. If you have an existing JSON file, keep the `--existing` argument on this command too.

```sh
uv run --python 3.12 test_discovery.py
uv run --python 3.12 check_discovery.py --live
```

Expect exactly `["bitpont_getTool", "bitpont_searchTools"]`. The script rejects duplicate, incomplete or unexpected lists. It initializes the connection and lists tools. It never sends a tool call. These results verify the client’s view of the catalog, without fetching rates or requesting a quote.

## Use the filtered tools

[Strands 1.70.0 compiles JSON allowlists as regular expressions](https://github.com/strands-agents/harness-sdk/blob/python/v1.70.0/strands-py/src/strands/tools/mcp/mcp_client.py#L3095-L3123). The anchors in this example match complete server-side names. A future tool that begins with the same letters stays hidden. Leave both anchors in place. The SDK may warn about the older Streamable HTTP helper used internally by the pinned version.

To use the reviewed connection inside a trusted Python application, import the helpers from this folder. Pass the verified list to your agent while the connection is open.

```python
from check_discovery import build_client, verify_tools

with build_client() as client:
    tools = verify_tools(client)
    print([tool.tool_name for tool in tools])
```

For example, before comparing [Ethereum Pendle maturities](https://www.bitpont.com/earn/pendle/markets/ethereum/), ask the agent to inspect the available inputs.

> Use bitpont_getTool for bitpont_read_pendle_markets. Show the supported networks and the pagination field. Stop after inspecting the schema.

Check the live response before using any input. The separate `bitpont_callTool` dispatcher can perform additional operations. This filter applies to the Strands tool list. Other clients or direct calls can have broader permissions. Keep approvals enabled and never put customer records, credentials or wallet details into tool arguments. Bitpont receives the requests you make. If you attach a model, check its permissions, tracing and fees separately.

The live check used Strands 1.70.0 and MCP 1.30.0. No model or AWS service was invoked.
