# /// script
# requires-python = ">=3.12"
# dependencies = ["langchain-mcp-adapters==0.3.2", "mcp==1.30.0", "httpx[socks]==0.29.0"]
# ///
"""Inspect a single native ETH perpetual book. No orders or wallet access."""
import argparse
import asyncio
import json
import re
from datetime import UTC, datetime
from decimal import Decimal, localcontext

ENDPOINT = "https://www.bitpont.com/api/v1/mcp"
TOOL = "bitpont_read_hyperliquid_book"
DEFAULT_SIZE = "500"


def number(value):
    if not isinstance(value, str) or not re.fullmatch(r"[0-9]{1,10}(?:\.[0-9]{1,8})?", value):
        raise ValueError("Invalid book decimal")
    amount = Decimal(value)
    if amount <= 0:
        raise ValueError("Expected positive price and size")
    return amount


def summarize(reply, size_eth=DEFAULT_SIZE):
    requested = number(size_eth)
    if (reply.get("resource") != "hyperliquid.book" or reply.get("state") != "available"
            or reply.get("freshness") != "observed" or reply.get("pagination") is not None):
        raise ValueError("Incomplete or wrong resource")
    book = reply.get("data")
    if (not isinstance(book, dict) or book.get("market") != "perp:1"
            or book.get("coin") != "ETH" or book.get("dex", "") != ""
            or book.get("kind", "perp") != "perp"):
        raise ValueError("Expected native ETH perpetual")
    venue, observed = book.get("time"), reply.get("observedAt")
    if (type(venue) is not int or type(observed) is not int
            or not 1_000_000_000_000 <= venue <= observed < 10_000_000_000_000
            or observed - venue > 30_000):
        raise ValueError("Missing or delayed venue time")

    levels = book.get("levels")
    if not isinstance(levels, list) or len(levels) != 2:
        raise ValueError("Missing book sides")
    sides = []
    for side in levels:
        if (not isinstance(side, list) or not 1 <= len(side) <= 20
                or not all(isinstance(row, dict) for row in side)):
            raise ValueError("Invalid book side")
        sides.append([(number(row.get("px")), number(row.get("sz"))) for row in side])
    bids, asks = sides
    prices = [px for px, _ in reversed(bids)] + [px for px, _ in asks]
    if any(a >= b for a, b in zip(prices, prices[1:])):
        raise ValueError("Unsorted, duplicate or crossed levels")

    with localcontext() as ctx:
        ctx.prec = 40
        remaining, cost = requested, Decimal(0)
        for price, size in asks:
            taken = min(size, remaining)
            cost += price * taken
            remaining -= taken
            if not remaining:
                break
        return {
            "market": "https://www.bitpont.com/perps/hyperliquid/eth/",
            "venueUTC": datetime.fromtimestamp(venue / 1000, UTC).isoformat(timespec="milliseconds"),
            "requestedETH": str(requested),
            "visibleUpToRequestETH": str(requested - remaining),
            "bestAskUSD": str(asks[0][0]),
            "weightedAskUSD": None if remaining else format(cost / requested, "f"),
        }


async def inspect_book(session, size_eth=DEFAULT_SIZE):
    number(size_eth)  # Validate locally. The server sees only a public market identifier.

    async def lookup(tool, arguments):
        result = await session.call_tool(tool, arguments)
        if result.isError or not isinstance(result.structuredContent, dict):
            raise ValueError("Bitpont lookup failed")
        return result.structuredContent

    meta = await lookup("bitpont_getTool", {"name": TOOL})
    flags = meta.get("annotations")
    if (meta.get("name") != TOOL or meta.get("id") != "hyperliquid.book"
            or meta.get("method") != "GET" or meta.get("scope") != "discovery:read"
            or meta.get("publicAccess") is not True or not isinstance(flags, dict)
            or flags.get("readOnlyHint") is not True or flags.get("destructiveHint") is not False):
        raise ValueError("Expected a public read-only book tool")
    return summarize(await lookup("bitpont_callTool", {
        "name": TOOL, "arguments": {"kind": "perp", "market": "perp:1"}
    }), size_eth)


async def main(size_eth):
    from httpx import AsyncClient
    from langchain_mcp_adapters.client import MultiServerMCPClient

    client = MultiServerMCPClient({"bitpont": {
        "transport": "http", "url": ENDPOINT, "timeout": 15, "sse_read_timeout": 15,
        "httpx_client_factory": AsyncClient,  # No automatic redirects.
    }})
    async with asyncio.timeout(45), client.session("bitpont") as session:
        print(json.dumps(await inspect_book(session, size_eth), indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--live", action="store_true", required=True, help="Query the hosted MCP server once")
    parser.add_argument("--size", default=DEFAULT_SIZE, help="ETH amount for local comparison (default 500)")
    args = parser.parse_args()
    try:
        number(args.size)
    except ValueError:
        parser.error("--size must be a positive decimal with at most 10 integer and 8 fractional digits")
    asyncio.run(main(args.size))
