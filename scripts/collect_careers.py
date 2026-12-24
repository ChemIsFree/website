#!/usr/bin/env python3
"""Collect public employer vacancies from documented ATS job-board APIs.

Supported adapters:
- Ashby Public Job Posting API
- Greenhouse Job Board API
- Lever Postings API

This is API-based collection, not HTML scraping. The registry contains only
employer boards whose canonical public listing pages have been checked.
The output intentionally omits full job descriptions and unverified deadlines.
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import quote
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
REGISTRY_PATH = ROOT / "data" / "careers-sources.json"
OUTPUT_PATH = ROOT / "data" / "careers.json"
USER_AGENT = "ChemIsFree-CareersCollector/1.0 (+https://github.com/ChemIsFree/website)"
TIMEOUT_SECONDS = 35

FIELD_KEYWORDS: dict[str, tuple[str, ...]] = {
    "Computational chemistry & cheminformatics": (
        "computational chem", "cheminformatics", "molecular modeling",
        "molecular modelling", "computer-aided drug design", "cadd",
        "virtual screening", "qsar", "molecular dynamics", "free energy",
        "fep", "in silico", "machine learning for chemistry"
    ),
    "Medicinal chemistry & drug design": (
        "medicinal chem", "drug design", "drug discovery", "hit-to-lead",
        "lead optimization", "lead optimisation", "small molecule design"
    ),
    "Organic & synthetic chemistry": (
        "organic chem", "synthetic chem", "synthesis", "reaction development",
        "chemical synthesis", "total synthesis"
    ),
    "Analytical chemistry & spectroscopy": (
        "analytical chem", "mass spectrometry", "nmr", "chromatography",
        "spectroscopy", "analytical development"
    ),
    "Chemical biology": (
        "chemical biology", "chemical proteomics", "bioconjugation",
        "chemoproteomics", "bioorthogonal"
    ),
    "Pharmaceutical sciences & formulation": (
        "pharmaceut", "formulation", "drug product", "drug delivery",
        "pharmaceutical science"
    ),
    "DMPK, ADME & pharmacology": (
        "dmpk", "adme", "pharmacokinetic", "pharmacology", "toxicology",
        "drug metabolism", "bioanalysis"
    ),
    "Materials, polymers & nanochemistry": (
        "materials chem", "polymer", "nanomaterial", "surface chemistry",
        "nanochemistry"
    ),
    "Physical, theoretical & quantum chemistry": (
        "physical chem", "theoretical chem", "quantum chem", "computational physics"
    ),
    "Process chemistry & CMC": (
        "process chem", "scale-up", "scale up", "cmc", "manufacturing science"
    ),
    "Catalysis & reaction engineering": (
        "catalysis", "catalyst", "reaction engineering"
    ),
    "Biochemistry, structural biology & protein science": (
        "structural biology", "protein science", "protein structure",
        "protein engineering", "biochemistry", "cryo-em", "cryo em"
    ),
    "Bioinformatics & scientific data science": (
        "bioinformatics", "computational biology", "biomedical data science",
        "scientific data science", "biological data science"
    ),
    "Inorganic & organometallic chemistry": (
        "inorganic chem", "organometallic", "coordination chemistry"
    ),
    "Small-molecule drug discovery & development": (
        "small molecule", "small-molecule", "drug substance", "drug product"
    ),
    "Oligonucleotide & nucleic acid chemistry": (
        "oligonucleotide", "nucleic acid chemistry", "sirna", "antisense",
        "nucleic acid therapeutics", "oligonucleotide engineering"
    ),
}


def utc_now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def load_json(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def fetch_json(url: str) -> Any:
    request = Request(url, headers={
        "User-Agent": USER_AGENT,
        "Accept": "application/json",
    })
    last_error: Exception | None = None
    for attempt in range(3):
        try:
            with urlopen(request, timeout=TIMEOUT_SECONDS) as response:
                return json.loads(response.read().decode("utf-8"))
        except Exception as exc:  # Network, HTTP and JSON errors are isolated per source.
            last_error = exc
            if attempt < 2:
                time.sleep(2 ** attempt)
    raise RuntimeError(f"Could not retrieve {url}: {last_error}")


def api_url(source: dict[str, Any]) -> str:
    adapter = source["adapter"].lower()
    board = quote(str(source["board"]), safe="")
    if adapter == "ashby":
        return f"https://api.ashbyhq.com/posting-api/job-board/{board}"
    if adapter == "greenhouse":
        return f"https://boards-api.greenhouse.io/v1/boards/{board}/jobs?content=false"
    if adapter == "lever":
        host = source.get("api_host", "api.lever.co").strip()
        return f"https://{host}/v0/postings/{board}?mode=json"
    raise ValueError(f"Unsupported ATS adapter: {adapter}")


def parse_datetime(value: Any, milliseconds: bool = False) -> str | None:
    if value in (None, ""):
        return None
    if isinstance(value, (int, float)):
        seconds = float(value) / (1000 if milliseconds or value > 10_000_000_000 else 1)
        return datetime.fromtimestamp(seconds, tz=timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    text = str(value).strip()
    if not text:
        return None
    try:
        parsed = datetime.fromisoformat(text.replace("Z", "+00:00"))
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)
        return parsed.astimezone(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    except ValueError:
        return None


def infer_position_type(text: str, employer: str = "") -> str:
    value = f"{text} {employer}".lower()
    if re.search(r"\b(ph\.?d\.?|doctoral|doctorate|studentship|doctoral researcher)\b", value):
        return "phd"
    if re.search(r"\b(post[ -]?doc|postdoctoral|post-doctoral|research fellow)\b", value):
        return "postdoc"
    if re.search(r"\b(intern|internship|graduate programme|graduate program|placement|trainee)\b", value):
        return "internship"
    if re.search(r"\b(professor|lecturer|faculty|assistant professor|associate professor|reader)\b", value):
        return "academic"
    return "job"


def infer_subcategories(text: str) -> list[str]:
    value = text.lower()
    return [label for label, terms in FIELD_KEYWORDS.items() if any(term in value for term in terms)]


def infer_workplace(job: dict[str, Any]) -> str:
    # workplaceType is authoritative: Ashby documents isRemote=true for both
    # Remote and Hybrid, so checking the boolean first would mislabel hybrid.
    raw = " ".join(str(job.get(key) or "") for key in ("workplaceType", "workplace_type", "locationType")).lower()
    if "hybrid" in raw:
        return "hybrid"
    if "remote" in raw or "distributed" in raw:
        return "remote"
    if "on-site" in raw or "onsite" in raw or "on site" in raw:
        return "onsite"
    if job.get("isRemote") is True or job.get("remote") is True:
        return "remote"
    return "not_disclosed"


def pick_location(job: dict[str, Any], adapter: str) -> str:
    if adapter == "ashby":
        locations = [job.get("location")]
        locations.extend(
            entry.get("location") for entry in job.get("secondaryLocations", [])
            if isinstance(entry, dict)
        )
        return " · ".join(dict.fromkeys(str(value).strip() for value in locations if value))
    if adapter == "greenhouse":
        location = job.get("location") or {}
        if isinstance(location, dict):
            return str(location.get("name") or "")
        return str(location or "")
    if adapter == "lever":
        categories = job.get("categories") or {}
        return str(categories.get("location") or "")
    return str(job.get("location") or "")


def pick_country(job: dict[str, Any], adapter: str) -> str:
    if adapter == "ashby":
        countries = []
        address = job.get("address") or {}
        postal = address.get("postalAddress") if isinstance(address, dict) else {}
        if isinstance(postal, dict):
            countries.append(postal.get("addressCountry"))
        for entry in job.get("secondaryLocations", []):
            if not isinstance(entry, dict):
                continue
            secondary_address = entry.get("address") or {}
            if isinstance(secondary_address, dict):
                countries.append(secondary_address.get("addressCountry"))
        return " · ".join(dict.fromkeys(str(value).strip() for value in countries if value))
    return ""


def pick_title(job: dict[str, Any], adapter: str) -> str:
    if adapter == "lever":
        return str(job.get("text") or job.get("title") or "").strip()
    return str(job.get("title") or job.get("name") or "").strip()


def pick_url(job: dict[str, Any], adapter: str) -> str:
    if adapter == "greenhouse":
        return str(job.get("absolute_url") or "")
    if adapter == "lever":
        return str(job.get("hostedUrl") or job.get("applyUrl") or "")
    return str(job.get("jobUrl") or job.get("applyUrl") or "")


def pick_source_items(payload: Any, adapter: str) -> list[dict[str, Any]]:
    if adapter == "lever":
        return payload if isinstance(payload, list) else []
    if isinstance(payload, dict):
        items = payload.get("jobs", [])
        return items if isinstance(items, list) else []
    return []


def normalize_job(source: dict[str, Any], job: dict[str, Any], checked_at: str, old: dict[str, Any] | None = None) -> dict[str, Any] | None:
    adapter = source["adapter"].lower()
    if adapter == "ashby" and job.get("isListed") is False:
        return None
    title = pick_title(job, adapter)
    url = pick_url(job, adapter)
    record_id = str(job.get("id") or url).strip()
    if not title or not url or not record_id:
        return None

    location = pick_location(job, adapter).strip()
    department = str(job.get("department") or job.get("team") or "")
    categories = job.get("categories") if isinstance(job.get("categories"), dict) else {}
    team = str(job.get("team") or categories.get("team") or "")
    context = " ".join([title, department, team, location, str(source.get("name") or "")])
    position_type = infer_position_type(context, source.get("name", ""))
    fields = infer_subcategories(context)
    # This is a chemistry/drug-discovery board, not a mirror of every role
    # offered by a registered employer. Omit roles that cannot be classified
    # from their public title, team, department or location metadata.
    if not fields:
        return None

    published = None
    if adapter == "lever":
        published = parse_datetime(job.get("createdAt"), milliseconds=True)
    elif adapter == "greenhouse":
        published = parse_datetime(job.get("first_published") or job.get("updated_at"))
    else:
        published = parse_datetime(job.get("publishedAt") or job.get("published_at"))

    workplace = infer_workplace(job)
    if adapter == "lever" and workplace == "not_disclosed":
        workplace = infer_workplace({"workplaceType": job.get("workplaceType")})

    stable_key = f"{source['id']}:{record_id}"
    digest = hashlib.sha256(stable_key.encode("utf-8")).hexdigest()[:20]
    old = old or {}
    return {
        "id": digest,
        "title": title,
        "organisation": source["name"],
        "position_type": position_type,
        "chemistry_subcategories": fields,
        "location": location or "Not specified by employer",
        "country": pick_country(job, adapter),
        "workplace_mode": workplace,
        "employment_type": str(job.get("employmentType") or categories.get("commitment") or ""),
        "department": department,
        "team": team,
        "search_terms": [str(source.get("name") or ""), department, team],
        "source_id": source["id"],
        "source_name": source["name"],
        "source_record_id": record_id,
        "source_url": source.get("careers_url", ""),
        "canonical_url": url,
        "apply_url": str(job.get("applyUrl") or url),
        "published_at": published,
        "deadline": None,
        "deadline_source": "not_disclosed",
        "first_seen_at": old.get("first_seen_at") or checked_at,
        "last_seen_at": checked_at,
        "source_checked_at": checked_at,
        "status": "open",
        "missing_successes": 0
    }


def extract_jobs(source: dict[str, Any]) -> list[dict[str, Any]]:
    payload = fetch_json(api_url(source))
    return pick_source_items(payload, source["adapter"].lower())


def deduplicate_by_url(items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    merged: dict[str, dict[str, Any]] = {}
    for item in items:
        key = item.get("canonical_url") or item["id"]
        if key not in merged:
            merged[key] = item
            merged[key]["additional_sources"] = []
            continue
        existing = merged[key]
        source_name = item.get("source_name")
        if source_name and source_name not in existing["additional_sources"]:
            existing["additional_sources"].append(source_name)
    return list(merged.values())


def collect() -> dict[str, Any]:
    registry = load_json(REGISTRY_PATH, {"public_api_sources": []})
    previous = load_json(OUTPUT_PATH, {"items": [], "sources_checked": []})
    previous_items = previous.get("items", []) if isinstance(previous, dict) else []
    previous_by_id = {item.get("id"): item for item in previous_items if item.get("id")}
    previous_sources = {item.get("id"): item for item in previous.get("sources_checked", [])}
    checked_at = utc_now()

    source_status: list[dict[str, Any]] = []
    items_by_id: dict[str, dict[str, Any]] = dict(previous_by_id)
    successes = 0

    for source in registry.get("public_api_sources", []):
        if not source.get("enabled", True):
            continue
        status = {
            "id": source["id"],
            "name": source["name"],
            "adapter": source["adapter"],
            "careers_url": source.get("careers_url", ""),
            "checked_at": checked_at,
            "status": "error",
            "item_count": 0,
            "error": None,
            "last_success_at": previous_sources.get(source["id"], {}).get("last_success_at")
        }
        try:
            raw_jobs = extract_jobs(source)
            successes += 1
            status["status"] = "success"
            status["item_count"] = len(raw_jobs)
            status["last_success_at"] = checked_at

            seen_ids: set[str] = set()
            for raw in raw_jobs:
                if not isinstance(raw, dict):
                    continue
                provisional = normalize_job(source, raw, checked_at)
                if not provisional:
                    continue
                job_id = provisional["id"]
                seen_ids.add(job_id)
                old = items_by_id.get(job_id)
                items_by_id[job_id] = normalize_job(source, raw, checked_at, old)

            # A missing record is not immediately declared withdrawn. It becomes
            # unverified after one successful miss and withdrawn after two.
            for job_id, old in list(items_by_id.items()):
                if old.get("source_id") != source["id"] or job_id in seen_ids:
                    continue
                misses = int(old.get("missing_successes", 0)) + 1
                old["missing_successes"] = misses
                old["source_checked_at"] = checked_at
                old["status"] = "withdrawn" if misses >= 2 else "unverified"
        except Exception as exc:
            status["error"] = str(exc)[:500]
            # Do not change vacancy status or timestamps on a failed source fetch.
        source_status.append(status)

    if successes == 0:
        raise RuntimeError("No registered public ATS source was retrieved successfully; existing careers data was left unchanged.")

    items = deduplicate_by_url(list(items_by_id.values()))
    items.sort(key=lambda item: item.get("published_at") or item.get("first_seen_at") or "", reverse=True)

    result = {
        "schema_version": 1,
        "generated_at": checked_at,
        "items": items,
        "sources_checked": source_status,
        "notice": "Employer vacancies collected from public job-board APIs. Always confirm the application status on the employer's original page."
    }

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    temporary = OUTPUT_PATH.with_suffix(".json.tmp")
    with temporary.open("w", encoding="utf-8") as handle:
        json.dump(result, handle, ensure_ascii=False, indent=2)
        handle.write("\n")
    temporary.replace(OUTPUT_PATH)
    return result


if __name__ == "__main__":
    try:
        data = collect()
        ok = sum(source.get("status") == "success" for source in data["sources_checked"])
        failed = len(data["sources_checked"]) - ok
        print(f"Collected {len(data['items'])} distinct employer vacancies; {ok} source(s) succeeded, {failed} failed.")
        for source in data["sources_checked"]:
            summary = f"- {source['name']}: {source['status']} ({source['item_count']} listings)"
            if source.get("error"):
                summary += f" — {source['error']}"
            print(summary)
    except Exception as exc:
        print(f"Careers collection failed: {exc}", file=sys.stderr)
        raise
