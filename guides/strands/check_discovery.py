# /// script
# requires-python = ">=3.12"
# dependencies = ["strands-agents==1.70.0", "mcp==1.30.0", "httpx[socks]==0.29.0"]
# ///
"""Verify Bitpont discovery in Strands without a model or a tool call."""

import argparse
import json
import os
from pathlib import Path
from urllib.parse import urlsplit

# Restrict the example process. Do not change tracing for a host application.
if __name__ == "__main__":
    os.environ["OTEL_SDK_DISABLED"] = "true"
    os.environ["AWS_EC2_METADATA_DISABLED"] = "true"

from strands.tools.mcp import MCPClient

URL = "https://www.bitpont.com/api/v1/mcp"
NAMES = ("bitpont_searchTools", "bitpont_getTool")
CONFIG = Path(__file__).with_name("bitpont-strands.json")


def unique_keys(items):
    result = dict(items)
    if len(result) != len(items):
        raise ValueError("Duplicate JSON key")
    return result


def read_config(path):
    doc = json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=unique_keys)
    if not isinstance(doc, dict):
        raise ValueError("Expected a JSON object")
    return doc


def check_existing(path):
    """Review literal Strands JSON locally, never load or start its servers."""
    doc = read_config(path)
    servers = doc.get("mcpServers", doc)
    if not isinstance(servers, dict):
        raise ValueError("Expected a Strands server map")
    for name, spec in servers.items():
        if not isinstance(spec, dict):
            raise ValueError("Review the existing configuration manually")
        url = spec.get("url", "")
        if not isinstance(url, str) or "$" in url:
            raise ValueError("Check existing URL variables manually before adding a server")
        parts = urlsplit(url.strip())
        if name.casefold() == "bitpont" or (
            parts.hostname in {"www.bitpont.com", "bitpont.com"}
            and parts.path.rstrip("/") == "/api/v1/mcp"
        ):
            raise ValueError("An existing Bitpont entry needs review. Reuse one connection.")


def build_client(path=CONFIG):
    config = read_config(path)
    allowed = [f"^{name}\\Z" for name in NAMES]
    expected = {"transport": "streamable-http", "url": URL, "tool_filters": {"allowed": allowed}}
    if config != {"mcpServers": {"bitpont": expected}}:
        raise ValueError("Expected only the verified Bitpont URL, transport and two exact tool filters")
    [client] = MCPClient.load_servers(config)
    return client


def verify_tools(client):
    tools = client.list_tools_sync()
    names = sorted(t.tool_name for t in tools)
    if names != sorted(NAMES) or tools.pagination_token:
        raise ValueError("Unexpected or incomplete tool list")
    return tools


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--existing", type=Path, help="Local Strands JSON to check for duplicate connections")
    parser.add_argument("--live", action="store_true", help="Connect once to Bitpont and list discovery tools")
    args = parser.parse_args()
    try:
        if args.existing:
            check_existing(args.existing)
        client = build_client()
        if args.live:
            with client:
                print(json.dumps(sorted(t.tool_name for t in verify_tools(client))))
        else:
            print("Local configuration verified. Use --live to perform discovery.")
    except (OSError, ValueError, TypeError) as exc:
        # Never echo an existing config file, credentials or its URL.
        raise SystemExit("Check your local JSON and any existing Bitpont connection. "
                         "The example needs both discovery tools and their exact filters.") from None
