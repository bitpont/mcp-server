# Check a completed BTC hour in Jupyter AI

Before comparing two prices in a notebook, check that they refer to the same completed hour. This example uses [Bitpont’s hosted MCP](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) to inspect BTC candles from GMX on Arbitrum.

## Before connecting

Use a separate, trusted JupyterLab workspace. Other compatible agents in the workspace can inherit this connection. Jupyternaut sends chat and persona IDs in HTTP headers during discovery, even before you ask for a chart. Bitpont receives the arguments of any tools you call. Keep private notebook data, wallet details and credentials out of requests.

The public connection needs no Bitpont key, wallet or local MCP process. Your model provider may require credentials and charge for usage. The dispatcher can invoke operations beyond public reads. Keep approvals enabled and skip the chart request if you cannot review the exact call.

## Add the server once

1. Use JupyterLab with [Jupyter AI and Jupyternaut](https://jupyter-ai.readthedocs.io/en/stable/users/jupyternaut/index.html) and a model that supports tools. The optional installation in your Jupyter environment is `python -m pip install 'jupyter-ai[jupyternaut]==3.3.0'`.
2. Review [bitpont.json](bitpont.json). For an empty workspace, save its contents as `.jupyter/mcp_settings.json` in the workspace root. If the file exists, preserve its settings and add only the single object to the existing `mcp_servers` array. Skip this step if the same URL is present. Resolve any name conflict before saving.
3. Restart JupyterLab. Open Agent Chat in that project and select Jupyternaut. The chat file’s location determines which nearby `.jupyter` directory applies. See [Jupyter AI’s HTTP configuration](https://jupyter-ai.readthedocs.io/en/stable/users/chat/tools.html#http-servers).

For manual configuration, the server type is `http` and the Streamable HTTP URL is `https://www.bitpont.com/api/v1/mcp`. Leave authentication headers empty.

## Check the tool first

> Use bitpont_getTool to inspect bitpont_read_gmx_chart. Report the method, resource, scope, public access and read-only flags. Stop before calling the dispatcher.

Expect GET, `gmx.chart`, `discovery:read`, public access, a read-only hint and no destructive hint. If the result differs, stop. The scope describes this lookup only.

## Request one chart

> Ask for approval before calling bitpont_callTool once. Use bitpont_read_gmx_chart with market btc and interval 1h. Reject missing, stale or partial data. Report the venue, observation time, UTC start and end of the last completed hour, and its closing price. Do not fetch a quote or place an order.

Check the dispatcher arguments before approval.

```json
{
  "name": "bitpont_read_gmx_chart",
  "arguments": { "market": "btc", "interval": "1h" }
}
```

Compare with [the public BTC chart response](https://www.bitpont.com/api/v1/read/gmx.chart?market=btc&interval=1h) for the same hour. Candle opening times are Unix seconds. The observation time is milliseconds. Use a candle only when `(time + 3600) * 1000 <= observedAt`. The newest row can still be forming. A price difference across venues alone does not establish a data error.

## Verify or disconnect

Run `node --test test/jupyter-ai.test.mjs` from the repository root to check the example offline. A separate discovery check using Jupyter AI 3.3.0 loader methods and test identifiers reached the hosted server and listed `bitpont_searchTools`, `bitpont_getTool` and `bitpont_callTool`. It did not run a model session or execute the chart request.

To disconnect, remove only the Bitpont entry you added, restart JupyterLab and start a fresh chat.
