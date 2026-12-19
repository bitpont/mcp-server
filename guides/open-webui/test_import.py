"""Offline checks for the disabled Open WebUI import. Python standard library only."""
import json
import unittest
from pathlib import Path


def unique_keys(items):
    result = dict(items)
    if len(result) != len(items):
        raise ValueError("Duplicate JSON key")
    return result


class ImportTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        folder = Path(__file__).parent
        raw = (folder / "bitpont-open-webui.json").read_text(encoding="utf-8")
        [cls.entry] = json.loads(raw, object_pairs_hook=unique_keys)
        cls.guide = (folder / "README.md").read_text(encoding="utf-8")

    def test_only_one_remote(self):
        self.assertEqual(set(self.entry), {
            "url", "type", "info", "config", "auth_type", "key", "headers", "forward_cookies"
        })
        self.assertEqual(self.entry["url"], "https://www.bitpont.com/api/v1/mcp")
        self.assertEqual(self.entry["type"], "mcp")
        self.assertEqual(self.entry["info"]["id"], "bitpont")

    def test_no_shared_access_or_authentication(self):
        self.assertEqual(self.entry["config"], {"enable": False, "access_grants": []})
        self.assertIs(self.entry["config"]["enable"], False)
        self.assertEqual(self.entry["auth_type"], "none")
        self.assertIs(self.entry["forward_cookies"], False)
        self.assertEqual(self.entry["key"], "")
        self.assertEqual(self.entry["headers"], {})

    def test_manual_review(self):
        filter_text = "bitpont_searchTools,bitpont_getTool"
        self.assertIn(filter_text, self.entry["info"]["description"])
        self.assertIn(filter_text, self.guide)
        self.assertIn("ENABLE_FORWARD_USER_INFO_HEADERS", self.guide)
        self.assertIn("bitpont_callTool", self.guide)


if __name__ == "__main__":
    unittest.main()
