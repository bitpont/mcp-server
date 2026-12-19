"""Offline checks for msol_backing.py using a fabricated supply and backing."""
import unittest
from unittest.mock import AsyncMock, patch

import msol_backing as m

NOW = 1_800_000_000_000


def snapshot():
    return {
        "resource": "marinade.state", "state": "available", "freshness": "observed",
        "servedAt": NOW, "observedAt": NOW, "pagination": None,
        "data": {
            "network": "solana", "provider": "marinade", "program": m.PROGRAM,
            "mint": m.MINT, "paused": False, "wallet": None, "at": NOW,
            "backing": "9000000000", "supply": "6000000000",
        },
    }


def metadata():
    return {
        "annotations": {"readOnlyHint": True, "destructiveHint": False},
        "id": "marinade.state", "name": m.TOOL, "method": "GET",
        "scope": "discovery:read", "publicAccess": True,
    }


class BackingTests(unittest.TestCase):
    def test_floor_only_at_final_lamport(self):
        quote = snapshot()
        self.assertEqual(m.summarize(quote, "2.5", NOW)["grossBackingSOL"], "3.750000000")
        quote["data"].update(backing="10000000000")
        self.assertEqual(m.summarize(quote, "3", NOW)["grossBackingSOL"], "5.000000000")
        self.assertEqual(m.summarize(quote, "0.000000001", NOW)["grossBackingSOL"], "0.000000001")

    def test_input_and_supply_limits(self):
        for amount in ("-1", "3e2", ".4", "0", "6.000000001", "0.0000000001", True, 2.5):
            with self.subTest(amount=amount), self.assertRaises(ValueError):
                m.summarize(snapshot(), amount, NOW)

    def test_bad_chain_or_condition(self):
        for key, value in (("program", "other"), ("mint", "other"), ("network", "other"),
                           ("wallet", "account"), ("partial", True), ("provider", "other"), ("paused", True),
                           ("paused", 0), ("supply", "0"), ("backing", "1.5"),
                           ("supply", str(2**64)), ("backing", 100), ("at", NOW + 1)):
            reply = snapshot()
            reply["data"][key] = value
            with self.subTest(key=key, value=value), self.assertRaises(ValueError):
                m.summarize(reply, "1", NOW)

    def test_partial_or_delayed_data(self):
        for key, value in (("resource", "other"), ("state", "partial"), ("freshness", "stale"),
                           ("partial", True), ("pagination", {"next": "1"}), ("servedAt", NOW + 5001),
                           ("observedAt", False)):
            with self.subTest(key=key), self.assertRaises(ValueError):
                m.summarize({**snapshot(), key: value}, "1", NOW)
        with self.assertRaises(ValueError):
            m.summarize(snapshot(), "1", NOW + 120_001)


class ToolTests(unittest.IsolatedAsyncioTestCase):
    async def test_amount_stays_local(self):
        tools = AsyncMock()
        tools.direct_call_tool.side_effect = [metadata(), snapshot()]
        with patch.object(m.time, "time_ns", return_value=NOW * 1_000_000):
            result = await m.inspect_backing(tools, "2.5")
        self.assertEqual(result["grossBackingSOL"], "3.750000000")
        self.assertEqual(tools.direct_call_tool.await_count, 2)
        tools.direct_call_tool.assert_awaited_with("bitpont_callTool", {"name": m.TOOL, "arguments": {}})

    async def test_no_dispatch_on_permission_change(self):
        for update in ({"scope": "other"}, {"publicAccess": False}, {"method": "POST"},
                       {"id": "other"}, {"name": "other"}, {"annotations": {}},
                       {"annotations": {"readOnlyHint": True, "destructiveHint": True}}):
            tools = AsyncMock()
            tools.direct_call_tool.return_value = {**metadata(), **update}
            with self.subTest(update=update), self.assertRaises(ValueError):
                await m.inspect_backing(tools)
            tools.direct_call_tool.assert_awaited_once_with("bitpont_getTool", {"name": m.TOOL})

    async def test_invalid_amount_makes_no_call(self):
        tools = AsyncMock()
        with self.assertRaises(ValueError):
            await m.inspect_backing(tools, "0")
        tools.direct_call_tool.assert_not_awaited()


if __name__ == "__main__":
    unittest.main()
