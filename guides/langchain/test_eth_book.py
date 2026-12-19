import unittest
from types import SimpleNamespace
from unittest.mock import AsyncMock

from eth_book import TOOL, inspect_book, summarize


def snapshot():
    return {
        "resource": "hyperliquid.book", "state": "available", "freshness": "observed",
        "observedAt": 1704067200100,
        "data": {"coin": "ETH", "market": "perp:1", "time": 1704067200000,
                 "levels": [[{"px": "99.9", "sz": "2"}],
                            [{"px": "100", "sz": "100"}, {"px": "100.25", "sz": "410"}]]},
    }


def session(**change):
    meta = {"name": TOOL, "id": "hyperliquid.book", "method": "GET",
            "scope": "discovery:read", "publicAccess": True,
            "annotations": {"readOnlyHint": True, "destructiveHint": False}, **change}
    results = [SimpleNamespace(isError=False, structuredContent=data) for data in (meta, snapshot())]
    return SimpleNamespace(call_tool=AsyncMock(side_effect=results))


class BookTest(unittest.IsolatedAsyncioTestCase):
    async def test_only_one_verified_book_and_partial_last_level(self):
        client = session()
        result = await inspect_book(client)
        self.assertEqual(client.call_tool.await_count, 2)
        client.call_tool.assert_any_await("bitpont_getTool", {"name": TOOL})
        client.call_tool.assert_awaited_with("bitpont_callTool", {
            "name": TOOL, "arguments": {"kind": "perp", "market": "perp:1"}
        })
        self.assertEqual(result["bestAskUSD"], "100")
        self.assertEqual(result["weightedAskUSD"], "100.20")
        self.assertEqual(result["venueUTC"], "2024-01-01T00:00:00.000+00:00")

    async def test_stop_before_dispatch_on_changed_metadata(self):
        for change in ({"scope": "other"}, {"publicAccess": False}, {"id": "other"},
                       {"method": "POST"}, {"annotations": {"readOnlyHint": True}}):
            client = session(**change)
            with self.assertRaises(ValueError):
                await inspect_book(client)
            client.call_tool.assert_awaited_once()

    async def test_custom_size_stays_local(self):
        client = session()
        result = await inspect_book(client, "0.5")
        self.assertEqual(result["weightedAskUSD"], "100")
        self.assertEqual(result["visibleUpToRequestETH"], "0.5")
        client.call_tool.assert_awaited_with("bitpont_callTool", {
            "name": TOOL, "arguments": {"kind": "perp", "market": "perp:1"}
        })

    async def test_bad_size_stops_before_request(self):
        client = session()
        for bad in ["0", "-1", "3e3", "NaN", "1.000000001", "0.000", 100]:
            with self.assertRaises(ValueError):
                await inspect_book(client, bad)
        client.call_tool.assert_not_awaited()

    def test_short_book_reports_only_shown_size(self):
        reply = snapshot()
        reply["data"]["levels"][1].pop()
        result = summarize(reply)
        self.assertEqual(result["visibleUpToRequestETH"], "100")
        self.assertIsNone(result["weightedAskUSD"])

    def test_reject_stale_wrong_venue_and_partial_sources(self):
        for change in ({"dex": "builder"}, {"coin": "ETHFI"}, {"market": "spot:1"},
                       {"time": 1704067100000}):
            reply = snapshot()
            reply["data"].update(change)
            with self.assertRaises(ValueError):
                summarize(reply)
        with self.assertRaises(ValueError):
            summarize({**snapshot(), "state": "partial"})

    def test_reject_crossed_unsorted_and_invalid_levels(self):
        for px in ("99.8", "100", "NaN", "-1", "1e9", 125):
            reply = snapshot()
            reply["data"]["levels"][1][1]["px"] = px
            with self.assertRaises(ValueError):
                summarize(reply)
        reply = snapshot()
        reply["data"]["levels"][0][0]["px"] = "101"
        with self.assertRaises(ValueError):
            summarize(reply)
