# Review a Bitpont connection in Open WebUI

Use the [hosted Bitpont MCP server](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) to check which inputs a DeFi lookup accepts before connecting it to a workflow. This [Open WebUI](https://docs.openwebui.com/features/tools/mcp/) example is for an administrator testing in an isolated workspace. The JSON starts disabled and grants no additional users or groups access.

**Set the filter by hand.** In Open WebUI v0.14.3 the [import and export handlers](https://github.com/open-webui/open-webui/blob/v0.14.3/src/lib/components/AddToolServerModal.svelte#L282-L371) omit the Function Name Filter List. Importing JSON alone cannot restrict the tools. Leaving that field empty exposes the full server catalog, including the dispatcher.

## Add a private connector

1. Open **Settings → Integrations** in the admin section. In **Tools → Connectors**, search for `bitpont` and `https://www.bitpont.com/api/v1/mcp`. If a matching connection exists, review it with its owner and skip the import. Do not edit a shared connection for this test.
2. Check that the instance allows external tools and has `ENABLE_FORWARD_USER_INFO_HEADERS` off. If it is on, the server can receive personal and chat identifiers even with Auth set to None. Stop if that setting is on or unknown. Avoid changing the instance-wide policy for this example.
3. Choose **+ → MCP** and open a fresh **Add Connection** dialog. Select **Import** and choose [bitpont-open-webui.json](bitpont-open-webui.json). Confirm **MCP (Streamable HTTP)**, URL `https://www.bitpont.com/api/v1/mcp`, ID `bitpont`, **Auth → None**, empty headers, no keys or extra access grants, and the disabled switch. Cancel if any setting differs. The importer can retain values from a previously edited form.
4. Under **Advanced → Function Name Filter List**, paste this line exactly.

```text
bitpont_searchTools,bitpont_getTool
```

5. Save with the switch still off. Reopen the private entry and confirm that the filter and restricted access were saved. Use **Verify Connection** to check connectivity. Verification can contact the endpoint even while disabled. The [verification route](https://github.com/open-webui/open-webui/blob/v0.14.3/backend/open_webui/routers/configs.py#L592-L626) lists the raw catalog, so a successful check is insufficient to confirm the filter.
6. Only after review, enable this private entry for the test. In a new chat, open **+ → Tools** and select Bitpont only for that chat. Check that the model sees just `bitpont_bitpont_searchTools` and `bitpont_bitpont_getTool`. Open WebUI prepends the connection ID. Disable the entry if you see extra tools or cannot confirm the list.

Open WebUI matches the end of each tool name. Future names with the same suffix may also match. This client filter does not restrict direct calls to the hosted server. Recheck it after updates, changes or another import. Keep approvals enabled and leave `bitpont_callTool` out of this workflow. That dispatcher can perform other operations.

## Inspect a market schema

Before comparing [Ethereum Pendle maturities](https://www.bitpont.com/earn/pendle/markets/ethereum/), an analyst can ask the model this question.

> Use bitpont_bitpont_getTool to inspect bitpont_read_pendle_markets. Which network input is required and how does pagination work? Stop after the schema lookup.

This lookup explains how to build a request. It does not retrieve rates or authorize a transaction. Bitpont receives the tool arguments. Keep personal data and wallet details out of prompts and arguments. Open WebUI can add server instructions to a chat. Review the endpoint before enabling it. Model or hosting costs may apply.

Disable the new connector when finished. Do not rely on an exported copy to preserve the filter.

## Verification

Run `python3 test_import.py` from this folder to check the file offline. The test only reads the local sample.

The v0.14.3 import and save functions were exercised in isolation. With local configuration and identity fixtures, the upstream connector refused the disabled entry and a non-admin user. After applying the manual filter in the fixture, its live connection returned only the two discovery tools. The initial protocol probe returned HTTP 400, then the SDK completed initialization and tool listing. The tests did not use a running Open WebUI installation, a model, an account or a tool call.
