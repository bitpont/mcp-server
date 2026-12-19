# Contributing to the hosted MCP guide

This repository contains connection instructions and remote client settings for [Bitpont MCP](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/). Use `https://www.bitpont.com/api/v1/mcp` for Streamable HTTP. Check for an existing guide or issue before proposing changes.

Keep settings minimal. Document where the client applies tool filters, what information it forwards, how users review requests and when a connection becomes active. Do not include credentials, logs, private account data or wallet details. See [security reporting](SECURITY.md) for private issues.

Use relative links to configuration files in this repository. Links to setup help and market pages should lead to the relevant page on Bitpont.com. The [offline checks](.github/workflows/check.yml) verify local links, JSON settings, installer payloads and the reviewed Rill configuration. No live service or package installation is required. Review changes to settings and their checks together.

Contributions are subject to the [integration license](LICENSE).
