#!/usr/bin/env python3
"""Offline tests for ChemIsFree's Lever public-postings collector."""
import importlib.util
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

SCRIPT = Path(__file__).with_name("collect_careers.py")
SPEC = importlib.util.spec_from_file_location("collect_careers", SCRIPT)
collector = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = collector
SPEC.loader.exec_module(collector)


class CareersCollectorTests(unittest.TestCase):
    def source(self):
        return {
            "id": "lever-test",
            "name": "Example Therapeutics",
            "adapter": "lever",
            "board": "example",
            "careers_url": "https://jobs.lever.co/example"
        }

    def test_api_url_uses_documented_lever_public_endpoint(self):
        url = collector.api_url(self.source())
        self.assertIn("https://api.lever.co/v0/postings/example", url)
        self.assertIn("mode=json", url)
        self.assertIn("skip=0", url)
        self.assertIn("limit=100", url)

    def test_api_url_supports_lever_eu_instance(self):
        source = self.source()
        source["api_host"] = "api.eu.lever.co"
        self.assertIn("https://api.eu.lever.co/v0/postings/example", collector.api_url(source))

    def test_non_lever_sources_are_not_collected_without_partner_approval(self):
        with self.assertRaises(ValueError):
            collector.api_url({"adapter": "ashby", "board": "example"})
        with self.assertRaises(ValueError):
            collector.api_url({"adapter": "greenhouse", "board": "example"})

    def test_paginates_until_the_last_partial_page(self):
        source = self.source()
        first_page = [{"id": str(index)} for index in range(100)]
        second_page = [{"id": "last"}]
        with patch.object(collector, "fetch_json", side_effect=[first_page, second_page]) as mocked:
            items = collector.extract_jobs(source)
        self.assertEqual(len(items), 101)
        self.assertIn("skip=0", mocked.call_args_list[0].args[0])
        self.assertIn("skip=100", mocked.call_args_list[1].args[0])

    def test_unexpected_api_response_is_a_source_error(self):
        with patch.object(collector, "fetch_json", return_value={"ok": False, "error": "Document not found"}):
            with self.assertRaises(RuntimeError):
                collector.extract_jobs(self.source())

    def test_normalizes_lever_vacancy_and_country(self):
        record = collector.normalize_job(
            self.source(),
            {
                "id": "posting-2",
                "text": "Principal Scientist, Medicinal Chemistry",
                "hostedUrl": "https://jobs.lever.co/example/posting-2",
                "applyUrl": "https://jobs.lever.co/example/posting-2/apply",
                "createdAt": 1797760000000,
                "country": "CH",
                "categories": {
                    "location": "Basel",
                    "allLocations": ["Zurich"],
                    "team": "Medicinal Chemistry",
                    "department": "Discovery",
                    "commitment": "Full-time"
                },
                "workplaceType": "Hybrid",
                "isRemote": True,
                "descriptionPlain": "This role applies computational chemistry, molecular docking, RDKit and QSAR to small-molecule drug discovery."
            },
            "2026-12-24T00:00:00Z"
        )
        self.assertEqual(record["position_type"], "job")
        self.assertEqual(record["workplace_mode"], "hybrid")
        self.assertEqual(record["country"], "Switzerland")
        self.assertIn("Basel", record["location"])
        self.assertIn("Zurich", record["location"])
        self.assertIn("Medicinal chemistry & drug design", record["chemistry_subcategories"])
        self.assertIn("Computational chemistry & cheminformatics", record["chemistry_subcategories"])
        self.assertIn("RDKit", record["search_terms"])
        self.assertNotIn("descriptionPlain", record, "Full vacancy descriptions must not be copied into the public dataset.")
        self.assertIsNotNone(record["published_at"])
        self.assertIsNone(record["deadline"])
        self.assertEqual(record["deadline_source"], "not_disclosed")

    def test_description_is_cleaned_and_not_returned_as_a_record_field(self):
        description = collector.description_for_classification({
            "descriptionPlain": "<p>Use <strong>RDKit</strong> and molecular docking.</p>"
        })
        self.assertIn("RDKit", description)
        self.assertNotIn("<p>", description)
        self.assertNotIn("<strong>", description)

    def test_hybrid_flag_is_not_mislabeled_as_remote(self):
        self.assertEqual(
            collector.infer_workplace({"isRemote": True, "workplaceType": "hybrid"}),
            "hybrid"
        )
        self.assertEqual(
            collector.infer_workplace({"isRemote": True}),
            "remote"
        )
        self.assertEqual(
            collector.infer_workplace({"workplaceType": "on-site"}),
            "onsite"
        )
        self.assertEqual(collector.infer_workplace({"location": "London"}), "not_disclosed")

    def test_unrelated_employer_roles_are_excluded(self):
        record = collector.normalize_job(
            self.source(),
            {
                "id": "software-1",
                "text": "Senior Software Engineer",
                "hostedUrl": "https://jobs.lever.co/example/software-1",
                "categories": {"location": "London", "team": "Engineering"}
            },
            "2026-12-24T00:00:00Z"
        )
        self.assertIsNone(record)

    def test_position_types_and_chemistry_categories(self):
        self.assertEqual(collector.infer_position_type("PhD student in organic chemistry"), "phd")
        self.assertEqual(collector.infer_position_type("Postdoctoral Research Fellow"), "postdoc")
        self.assertEqual(collector.infer_position_type("Assistant Professor of Chemistry"), "academic")
        self.assertEqual(collector.infer_position_type("Chemistry Internship"), "internship")
        self.assertIn(
            "Oligonucleotide & nucleic acid chemistry",
            collector.infer_subcategories("Scientist, Oligonucleotide Engineering")
        )
        self.assertIn(
            "Small-molecule drug discovery & development",
            collector.infer_subcategories("Senior Analytical Scientist, Small Molecule")
        )

    def test_first_seen_is_preserved(self):
        previous = {"first_seen_at": "2026-12-01T00:00:00Z"}
        record = collector.normalize_job(
            self.source(),
            {
                "id": "posting-3",
                "text": "Medicinal Chemist",
                "hostedUrl": "https://jobs.lever.co/example/posting-3",
                "categories": {"location": "Basel", "team": "Discovery"}
            },
            "2026-12-24T00:00:00Z",
            previous
        )
        self.assertEqual(record["first_seen_at"], previous["first_seen_at"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
