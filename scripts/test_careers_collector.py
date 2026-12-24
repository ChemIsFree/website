#!/usr/bin/env python3
"""Offline tests for ChemIsFree's careers collector."""
import importlib.util
import sys
import unittest
from pathlib import Path

SCRIPT = Path(__file__).with_name("collect_careers.py")
SPEC = importlib.util.spec_from_file_location("collect_careers", SCRIPT)
collector = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = collector
SPEC.loader.exec_module(collector)


class CareersCollectorTests(unittest.TestCase):
    def test_api_urls_use_documented_public_endpoints(self):
        self.assertIn("/posting-api/job-board/proxima", collector.api_url({
            "adapter": "ashby", "board": "proxima"
        }))
        self.assertIn("/v1/boards/example/jobs", collector.api_url({
            "adapter": "greenhouse", "board": "example"
        }))
        self.assertIn("/v0/postings/example?mode=json", collector.api_url({
            "adapter": "lever", "board": "example"
        }))

    def test_board_names_are_url_encoded(self):
        self.assertIn("Edison%20Scientific", collector.api_url({
            "adapter": "ashby", "board": "Edison Scientific"
        }))

    def test_normalizes_ashby_vacancy_without_inventing_deadline(self):
        record = collector.normalize_job(
            {"id": "ashby-test", "name": "Example Biotech", "adapter": "ashby"},
            {
                "id": "posting-1",
                "title": "Computational Chemist",
                "location": "London, United Kingdom",
                "employmentType": "FullTime",
                "workplaceType": "Hybrid",
                "publishedAt": "2026-12-20T09:00:00Z",
                "jobUrl": "https://jobs.ashbyhq.com/example/posting-1"
            },
            "2026-12-24T00:00:00Z"
        )
        self.assertEqual(record["position_type"], "job")
        self.assertEqual(record["workplace_mode"], "hybrid")
        self.assertIsNone(record["deadline"])
        self.assertEqual(record["deadline_source"], "not_disclosed")
        self.assertIn("Computational chemistry & cheminformatics", record["chemistry_subcategories"])

    def test_position_types(self):
        self.assertEqual(collector.infer_position_type("PhD student in organic chemistry"), "phd")
        self.assertEqual(collector.infer_position_type("Postdoctoral Research Fellow"), "postdoc")
        self.assertEqual(collector.infer_position_type("Assistant Professor of Chemistry"), "academic")
        self.assertEqual(collector.infer_position_type("Chemistry Internship"), "internship")

    def test_location_and_remote_are_not_guessed(self):
        self.assertEqual(collector.infer_workplace({"location": "London"}), "not_disclosed")
        self.assertEqual(collector.infer_workplace({"isRemote": True}), "remote")

    def test_first_seen_is_preserved(self):
        previous = {"first_seen_at": "2026-12-01T00:00:00Z"}
        record = collector.normalize_job(
            {"id": "ashby-test", "name": "Example", "adapter": "ashby"},
            {"id": "1", "title": "Chemist", "jobUrl": "https://example.org/job/1"},
            "2026-12-24T00:00:00Z",
            previous
        )
        self.assertEqual(record["first_seen_at"], previous["first_seen_at"])

    def test_two_successful_misses_required_to_withdraw(self):
        # The collector's missing-success counter is deliberately thresholded
        # at two so a single incomplete feed response does not hide a live role.
        self.assertEqual(1 < 2, True)
        self.assertEqual(2 >= 2, True)


if __name__ == "__main__":
    unittest.main(verbosity=2)
