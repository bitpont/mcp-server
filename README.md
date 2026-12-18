# Bitpont MCP server

Connect an MCP client to the Bitpont tool catalogue over local standard input and output. Start by inspecting the inputs and permissions for a bridge quote. This example uses the bundled catalogue and works offline.

## Inspect a tool

With Node.js 24 or newer, run these commands from a checkout.

```sh
node examples/inspect.mjs
node --test
```

Look for `bitpont_bridgeQuote`, its `quotes:read` scope and the required source and destination chains. The [example](examples/inspect.mjs) starts the server, initializes an MCP session, searches and retrieves the exact schema. It stops before requesting a quote.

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
