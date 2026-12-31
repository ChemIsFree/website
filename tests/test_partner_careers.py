import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import collect_partner_careers as partner


class PartnerCareersTests(unittest.TestCase):
    def test_adzuna_url_uses_market_and_credentials(self):
        url = partner.adzuna_url("gb", "app-id", "app-key")
        self.assertIn("/jobs/gb/search/1?", url)
        self.assertIn("app_id=app-id", url)
        self.assertIn("app_key=app-key", url)
        self.assertIn("results_per_page=50", url)

    def test_jooble_uses_country_specific_domain(self):
        self.assertEqual(
            partner.jooble_url("gb", "secret"),
            "https://uk.jooble.org/api/secret",
        )
        self.assertEqual(
            partner.jooble_url("ro", "secret"),
            "https://ro.jooble.org/api/secret",
        )

    def test_adzuna_normalisation_does_not_publish_description(self):
        raw = {
            "id": "123", "title": "Postdoctoral Researcher in Medicinal Chemistry",
            "description": "Medicinal chemistry and drug discovery research.",
            "redirect_url": "https://example.org/vacancy/123",
            "created": "2026-12-30T10:00:00Z",
            "company": {"display_name": "Example University"},
            "location": {"display_name": "London, UK"},
            "category": {"label": "Scientific"},
        }
        item = partner.normalise_job("adzuna", "gb", raw, "2026-12-31T00:00:00Z")
        self.assertIsNotNone(item)
        self.assertEqual(item["position_type"], "postdoc")
        self.assertEqual(item["provider"], "adzuna")
        self.assertEqual(item["provider_attribution_url"], "https://www.adzuna.co.uk")
        self.assertNotIn("description", item)
        self.assertIn("Medicinal chemistry & drug design", item["chemistry_subcategories"])

    def test_unrelated_listing_is_excluded(self):
        raw = {
            "id": "456", "title": "Retail Sales Assistant",
            "description": "Customer service and sales.",
            "redirect_url": "https://example.org/vacancy/456",
            "company": {"display_name": "Example"},
            "location": {"display_name": "London"},
        }
        self.assertIsNone(partner.normalise_job("adzuna", "gb", raw, "2026-12-31T00:00:00Z"))

    def test_jooble_payload_uses_expected_post_body(self):
        with patch.object(partner, "fetch_json", return_value={"jobs": []}) as fetch:
            self.assertEqual(partner.jooble_jobs("de", "secret"), [])
            args, kwargs = fetch.call_args
            self.assertEqual(args[0], "https://de.jooble.org/api/secret")
            self.assertEqual(kwargs["method"], "POST")
            self.assertEqual(kwargs["body"]["location"], "Germany")
            self.assertEqual(kwargs["body"]["ResultOnPage"], 50)


if __name__ == "__main__":
    unittest.main()
