# /// script
# requires-python = ">=3.12"
# dependencies = ["strands-agents==1.70.0", "mcp==1.30.0", "httpx[socks]==0.29.0"]
# ///
"""Exercise Strands and its real Streamable HTTP client against a fixture."""

import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

os.environ["OTEL_SDK_DISABLED"] = "true"
os.environ["AWS_EC2_METADATA_DISABLED"] = "true"

import httpx
from check_discovery import URL, build_client, check_existing, verify_tools


class StrandsDiscovery(unittest.TestCase):
    def setUp(self):
        self.catalog = ["bitpont_searchTools", "bitpont_getTool", "bitpont_callTool",
                        "bitpont_getToolExtra", "bitpont_searchTools2", "future_tool"]
        self.cursor = None
        self.methods = []

    async def transport(self, request):
        self.assertEqual(str(request.url), URL)
        self.assertEqual(request.method, "POST")
        for field in ("authorization", "cookie", "x-api-key"):
            self.assertNotIn(field, request.headers)
        rpc = json.loads(await request.aread())
        method = rpc["method"]
        self.methods.append(method)
        if method == "initialize":
            result = {"serverInfo": {"name": "local", "version": "1"},
                      "capabilities": {"tools": {}}, "protocolVersion": "2025-11-25"}
        elif method == "notifications/initialized":
            return httpx.Response(202)
        else:
            self.assertEqual(method, "tools/list")
            result = {"tools": [{"name": t, "inputSchema": {"type": "object"}} for t in self.catalog]}
            if self.cursor:
                result["nextCursor"] = self.cursor
        return httpx.Response(200, json={"jsonrpc": "2.0", "id": rpc["id"], "result": result})

    def discover(self):
        with patch.object(httpx.AsyncHTTPTransport, "handle_async_request", self.transport):
            with build_client() as client:
                return verify_tools(client)

    def test_native_filters_are_exact(self):
        names = sorted(t.tool_name for t in self.discover())
        self.assertEqual(names, ["bitpont_getTool", "bitpont_searchTools"])
        self.assertEqual(self.methods, ["initialize", "notifications/initialized", "tools/list"])

    def test_missing_tool(self):
        self.catalog.remove("bitpont_searchTools")
        with self.assertRaises(ValueError):
            self.discover()

    def test_duplicate_tool(self):
        self.catalog.append("bitpont_getTool")
        with self.assertRaises(ValueError):
            self.discover()

    def test_incomplete_listing(self):
        self.cursor = "another-page"
        with self.assertRaises(ValueError):
            self.discover()

    def test_local_checks(self):
        with tempfile.TemporaryDirectory() as directory:
            p = Path(directory) / "fixture.json"
            p.write_text('{"other":{"url":"https://example.test/mcp"}}', encoding="utf-8")
            check_existing(p)
            for doc in (
                '{"mcpServers":{"other":{"url":"' + URL + '/"}}}',
                '{"Bitpont":{"disabled":true}}',
                '{"other":{"url":"$' + '{SERVER}"}}',
                '{"other":{},"other":{}}',
            ):
                p.write_text(doc, encoding="utf-8")
                with self.assertRaises(ValueError):
                    check_existing(p)
                with self.assertRaises(ValueError):
                    build_client(p)
            self.assertFalse(self.methods)


if __name__ == "__main__":
    unittest.main()
