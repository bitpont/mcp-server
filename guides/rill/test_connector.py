"""Offline checks for the Bitpont discovery connector. Requires PyYAML."""
import unittest
from pathlib import Path

import yaml


class UniqueKeys(yaml.SafeLoader):
    def construct_mapping(self, node, deep=False):
        result = super().construct_mapping(node, deep)
        if len(result) != len(node.value):
            raise ValueError("Duplicate YAML keys")
        return result


class ConnectorTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        source = Path(__file__).parent / "connectors" / "bitpont.yaml"
        cls.config = yaml.load(source.read_text(encoding="utf-8"), Loader=UniqueKeys)

    def test_remote_endpoint(self):
        self.assertEqual(set(self.config), {
            "type", "driver", "url", "display_name", "connect_timeout",
            "ai_instructions", "headers", "security",
        })
        self.assertEqual(self.config["type"], "connector")
        self.assertEqual(self.config["driver"], "mcp")
        self.assertEqual(self.config["url"], "https://www.bitpont.com/api/v1/mcp")
        self.assertEqual(self.config["connect_timeout"], "25s")

    def test_header_checks_identity_without_transmitting_it(self):
        self.assertEqual(self.config["headers"], {
            "X-Rill-Mode": '{{ if ne .user.email "" }}discovery{{ else }}'
                           '{{ fail "Select an identified Rill user first" }}{{ end }}'
        })

    def test_analyst_discovery_only(self):
        self.assertEqual(self.config["security"], {
            "access": True,
            "agents": ["analyst"],
            "include": [{"if": "true", "names": ["bitpont_searchTools", "bitpont_getTool"]}],
        })


if __name__ == "__main__":
    unittest.main()
