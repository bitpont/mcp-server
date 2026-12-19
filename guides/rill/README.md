# Inspect Bitpont chart inputs in Rill

Check whether Bitpont supports the candle interval a dashboard needs before writing an ingestion query. This [Rill external MCP connector](https://docs.rilldata.com/guide/ai/external-mcp) lets the Analyst agent search and inspect tool schemas. It does not retrieve chart data. No Bitpont key or wallet is needed.

1. Search your Rill project for `https://www.bitpont.com/api/v1/mcp`. If it is already configured, review its permissions and reuse it. Otherwise copy [bitpont.yaml](connectors/bitpont.yaml) to `connectors/bitpont.yaml` in the project.
2. Use a Rill session with access checks enabled and an email attribute. In Rill Developer, use **View As** with a mock user such as `analyst@example.test` from `mock_users` in `rill.yaml`. The default local session [skips connector access checks](https://github.com/rilldata/rill/blob/v0.93.7/runtime/security.go#L336-L343). The template blocks its tool discovery. The custom header sends the fixed word `discovery`. It never contains the email. Rill can still ping the endpoint on project load.
3. Inspect **Bitpont API discovery** under **External tools**. Expect only `bitpont_searchTools` and `bitpont_getTool`. If you see `bitpont_callTool`, stop and check the active identity and policy. That dispatcher can invoke additional operations.

For a local test, add this entry to the existing `mock_users` list in `rill.yaml`. Create the list only if it is missing. Use the mock identity only in a local test project.

```yaml
mock_users:
  - email: analyst@example.test
```

The filter is enforced in Rill. A project editor can change it. Other connections to Bitpont can have broader permissions. Keep approvals enabled. Bitpont receives the arguments of tool calls. Rill hosting or model usage may incur charges.

If your project already has Analyst chat enabled, try this prompt.

> Inspect the schema for bitpont_read_hyperliquid_chart with bitpont_getTool. Which market field is required and which candle intervals are supported? Stop after the schema lookup.

The tested schema required `market` and accepted `5m`, `15m`, `1h`, `4h` and `1d`. Check the current response before building a query. Keep customer records and wallet details out of tool inputs. [Bitpont MCP guide](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/)

## Verify locally

With Python 3 and PyYAML, run `python3 test_connector.py` from this folder. This checks the configuration offline. Rill project validation itself can contact the configured server.

Tested with [Rill v0.93.7](https://github.com/rilldata/rill/releases/tag/v0.93.7). An identified mock analyst connected to the hosted endpoint and saw the two permitted tools. A separate MCP SDK check retrieved the chart schema. These checks used the Rill Developer API and a separate schema request. They did not exercise the UI, Rill Cloud, model chat or a chart data call.
