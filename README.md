# Bitpont MCP server

Connect an MCP client to the Bitpont tool catalogue over local standard input and output. Start by inspecting the inputs and permissions for a bridge quote. This example uses the bundled catalogue and works offline.

Before installing, you can inspect the [three tool schemas on Glama](https://glama.ai/mcp/servers/bitpont/mcp-server). Start with `bitpont_getTool` to see which inputs a quote requires. To compare routes manually, open [Bitpont Bridge](https://www.bitpont.com/bridge/) and use the same assets, networks and amount.

## Inspect a tool

With Node.js 24 or newer, run these commands from a checkout.

```sh
node examples/inspect.mjs
node --test
```

Look for `bitpont_bridgeQuote`, its `quotes:read` scope and the required source and destination chains. The [example](examples/inspect.mjs) starts the server, initializes an MCP session, searches and retrieves the exact schema. It stops before requesting a quote.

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
