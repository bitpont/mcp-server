# Contributing to the hosted MCP guide

This repository contains connection instructions and remote client settings for [Bitpont MCP](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/). For Streamable HTTP, use `https://www.bitpont.com/api/v1/mcp?catalog=full` for the 1,253 named tools or `https://www.bitpont.com/api/v1/mcp?catalog=compact` for the three helpers. Keep the query string in client settings and examples. Check for an existing guide or issue before proposing changes.

Keep settings minimal. Document where the client applies tool filters, what information it forwards, how users review requests and when a connection becomes active. Do not include credentials, logs, private account data or wallet details. See [security reporting](SECURITY.md) for private issues.

Use relative links to configuration files in this repository. Links to setup help and market pages should lead to the relevant page on Bitpont.com. The [offline checks](.github/workflows/check.yml) verify local links, JSON settings, installer payloads, the Rill configuration and all fenced examples. No live service or package installation is required.

Keep connection settings and examples free of fee overrides, collection addresses and alternate API endpoints. When changing a code block, review the complete command or data and update the matching entry in the workflow’s `examples` table.

Contributions are subject to the [integration license](LICENSE).
