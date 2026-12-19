# /// script
# requires-python = ">=3.12"
# dependencies = [
#     "pydantic-ai-slim[mcp]==2.83.0",
#     "fastmcp-slim[client]==3.4.16",
#     "mcp==1.30.0",
#     "httpx[socks]==0.29.0",
# ]
# ///
"""Read Marinade's public state once. Calculate gross SOL backing locally."""
import argparse
import asyncio
import json
import re
import time
from datetime import UTC, datetime

ENDPOINT = "https://www.bitpont.com/api/v1/mcp"
TOOL = "bitpont_read_marinade_state"
PROGRAM = "MarBmsSgKXdrN1egZf5sqe1TMai9K1rChYNDJgjq7aD"
MINT = "mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So"
UNIT = 1_000_000_000


def units(amount):
    if not isinstance(amount, str) or not re.fullmatch(r"(?:0|[1-9][0-9]{0,8})(?:\.[0-9]{1,9})?", amount):
        raise ValueError("Expected decimal mSOL with up to nine places on each side")
    whole, _, fraction = amount.partition(".")
    raw = int(whole) * UNIT + int(fraction.ljust(9, "0"))
    if not raw:
        raise ValueError("Expected positive mSOL")
    return raw


def positive_u64(value):
    if (not isinstance(value, str) or not re.fullmatch(r"[1-9][0-9]{0,19}", value)
            or int(value) >= 2**64):
        raise ValueError("Invalid backing or supply")
    return int(value)


def summarize(reply, amount, now_ms):
    if (not isinstance(reply, dict) or reply.get("resource") != "marinade.state"
            or reply.get("state") != "available" or reply.get("freshness") != "observed"
            or reply.get("partial") or reply.get("pagination") is not None):
        raise ValueError("Expected a complete Marinade snapshot")
    state = reply.get("data")
    if (not isinstance(state, dict) or state.get("network") != "solana"
            or state.get("provider") != "marinade" or state.get("program") != PROGRAM
            or state.get("mint") != MINT or state.get("paused") is not False
            or state.get("partial") or state.get("wallet") is not None):
        raise ValueError("Unexpected identity, paused program or wallet-specific data")
    at, observed, served = state.get("at"), reply.get("observedAt"), reply.get("servedAt")
    if (not all(type(t) is int for t in (at, observed, served))
            or not now_ms - 120_000 <= at <= observed <= served <= now_ms + 5_000):
        raise ValueError("Stale or inconsistent snapshot")

    # Both assets have nine decimal places. Floor once, after multiplying.
    backing = positive_u64(state.get("backing"))
    supply = positive_u64(state.get("supply"))
    raw = units(amount)
    if raw > supply:
        raise ValueError("Amount exceeds reported mSOL supply")
    whole, remainder = divmod(raw * backing // supply, UNIT)
    return {
        "mSOL": amount,
        "grossBackingSOL": f"{whole}.{remainder:09d}",
        "observedUTC": datetime.fromtimestamp(at / 1000, UTC).isoformat(timespec="milliseconds"),
        "market": "https://www.bitpont.com/earn/solana/marinade/",
    }


async def inspect_backing(toolset, amount="1"):
    units(amount)  # Reject bad input before making a tool call.
    meta = await toolset.direct_call_tool("bitpont_getTool", {"name": TOOL})
    flags = meta.get("annotations") if isinstance(meta, dict) else None
    if (not isinstance(flags, dict) or flags.get("readOnlyHint") is not True
            or flags.get("destructiveHint") is not False or meta.get("name") != TOOL
            or meta.get("id") != "marinade.state" or meta.get("method") != "GET"
            or meta.get("scope") != "discovery:read" or meta.get("publicAccess") is not True):
        raise ValueError("Expected public read-only Marinade state")
    reply = await toolset.direct_call_tool("bitpont_callTool", {"name": TOOL, "arguments": {}})
    return summarize(reply, amount, time.time_ns() // 1_000_000)


async def main(amount):
    from httpx import AsyncClient
    from pydantic_ai.mcp import MCPToolset

    async with asyncio.timeout(45), AsyncClient(timeout=15, follow_redirects=False) as http:
        async with MCPToolset(
            ENDPOINT, http_client=http, init_timeout=15, read_timeout=15,
            max_retries=0, tool_error_behavior="error",
        ) as toolset:
            print(json.dumps(await inspect_backing(toolset, amount), indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--live", action="store_true", required=True, help="Query Bitpont over MCP once")
    parser.add_argument("--msol", default="1", help="Illustrative local mSOL amount (default 1)")
    args = parser.parse_args()
    try:
        units(args.msol)
    except ValueError as exc:
        parser.error(str(exc))
    try:
        asyncio.run(main(args.msol))
    except Exception as exc:
        raise SystemExit(f"No backing result ({type(exc).__name__}). Check permissions, freshness and request limits.") from None
