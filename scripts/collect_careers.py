#!/usr/bin/env python3
"""Collect public employer vacancies from documented ATS job-board APIs.

Supported adapters:
- Lever Postings API (published postings may be scraped by third parties)
- Teamtailor dedicated job-board XML feed (provider-issued partner feed)
- Personio XML feed (employer-authorised feeds only)

This is API/feed-based collection, not HTML scraping. The registry contains
only verified employer boards or feeds with the required access permission.
The output intentionally omits full job descriptions and unverified deadlines.
"""
from __future__ import annotations

import hashlib
import html
import json
import os
import re
import sys
import xml.etree.ElementTree as ET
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


def fetch_text(url: str) -> str:
    request = Request(url, headers={
        "User-Agent": USER_AGENT,
        "Accept": "application/xml, application/rss+xml, text/xml;q=0.9, */*;q=0.8",
    })
    last_error: Exception | None = None
    for attempt in range(3):
        try:
            with urlopen(request, timeout=TIMEOUT_SECONDS) as response:
                return response.read().decode("utf-8")
        except Exception as exc:
            last_error = exc
            if attempt < 2: time.sleep(2 ** attempt)
    raise RuntimeError(f"Could not retrieve {url}: {last_error}")

def xml_child_text(node: ET.Element, path: str) -> str:
    child = node.find(path)
    return (child.text or "").strip() if child is not None and child.text else ""

def parse_teamtailor_feed(xml_text: str) -> list[dict[str, Any]]:
    root = ET.fromstring(xml_text)
    if root.tag.lower() != "source": raise RuntimeError("Teamtailor feed did not contain the documented <source> root.")
    records = []
    for job in root.findall("job"):
        locations = []
        for location in job.findall("locations/location"):
            city, country = xml_child_text(location, "city"), xml_child_text(location, "country")
            label = ", ".join(part for part in (city, country) if part)
            if label: locations.append(label)
        headquarters = job.find("headquarters")
        if not locations and headquarters is not None:
            label = ", ".join(part for part in (xml_child_text(headquarters, "city"), xml_child_text(headquarters, "country")) if part)
            if label: locations.append(label)
        remote = xml_child_text(job, "remotestatus").lower()
        workplace = "remote" if remote == "fully" else "hybrid" if remote == "hybrid" else "onsite" if remote == "none" else ""
        records.append({"id": ":".join(value for value in (xml_child_text(job, "companyuuid"), xml_child_text(job, "referencenumber")) if value),
            "company": xml_child_text(job, "company"), "text": xml_child_text(job, "title"), "hostedUrl": xml_child_text(job, "url"), "applyUrl": xml_child_text(job, "applyurl") or xml_child_text(job, "url"), "createdAt": xml_child_text(job, "createddate") or xml_child_text(job, "startdate"), "country": xml_child_text(job, "locations/location/country") or xml_child_text(job, "headquarters/country"), "categories": {"location": " · ".join(locations), "department": xml_child_text(job, "department/name"), "team": xml_child_text(job, "role/name"), "commitment": xml_child_text(job, "employmenttype")}, "workplaceType": workplace, "descriptionPlain": xml_child_text(job, "description")})
    return records

def parse_personio_feed(xml_text: str, feed_url: str) -> list[dict[str, Any]]:
    root = ET.fromstring(xml_text)
    if root.tag.lower() != "workzag-jobs": raise RuntimeError("Personio feed did not contain the documented <workzag-jobs> root.")
    from urllib.parse import urlsplit, urlunsplit
    parsed_url = urlsplit(feed_url)
    base_url = urlunsplit((parsed_url.scheme, parsed_url.netloc, "", "", "")).rstrip("/")
    records = []
    for position in root.findall("position"):
        record_id, title = xml_child_text(position, "id"), xml_child_text(position, "name")
        if not record_id or not title: continue
        offices = [xml_child_text(position, "office")]
        offices.extend((item.text or "").strip() for item in position.findall("additionalOffices/office"))
        descriptions = []
        for block in position.findall("jobDescriptions/jobDescription"):
            value = block.find("value")
            if value is not None and value.text: descriptions.append(value.text)
        job_url = f"{base_url}/job/{quote(record_id, safe='')}"
        records.append({"id": record_id, "text": title, "hostedUrl": job_url, "applyUrl": job_url, "createdAt": xml_child_text(position, "createdAt"), "country": "", "categories": {"location": " · ".join(dict.fromkeys(value for value in offices if value)), "department": xml_child_text(position, "department"), "team": xml_child_text(position, "recruitingCategory"), "commitment": xml_child_text(position, "schedule")}, "workplaceType": "", "descriptionPlain": " ".join(descriptions + [xml_child_text(position, "keywords")])})
    return records

def api_url(source: dict[str, Any], skip: int = 0, limit: int = 100) -> str:
    if source.get("adapter", "").lower() != "lever":
        raise ValueError("The Lever URL builder only supports the Lever public postings API.")
    host = source.get("api_host", "api.lever.co").strip()
    board = quote(str(source["board"]), safe="")
    return f"https://{host}/v0/postings/{board}?mode=json&skip={skip}&limit={limit}"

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


SEARCH_SKILL_TERMS = (
    "RDKit", "Python", "QSAR", "QSPR", "molecular docking",
    "virtual screening", "molecular dynamics", "free-energy perturbation",
    "FEP", "CADD", "cheminformatics", "molecular modelling",
    "molecular modeling", "structure-based drug design", "ligand-based drug design",
    "machine learning", "deep learning", "AI drug discovery", "ADMET",
    "HPLC", "UPLC", "LC-MS", "LC-MS/MS", "mass spectrometry", "NMR",
    "chromatography", "analytical development", "solid-phase synthesis",
    "oligonucleotide synthesis", "siRNA", "peptide synthesis", "GMP", "CMC",
    "formulation", "process development", "catalysis", "polymer chemistry"
)


def description_for_classification(job: dict[str, Any]) -> str:
    """Read public vacancy text for classification only; never publish it."""
    fields = [
        job.get("descriptionPlain"),
        job.get("openingPlain"),
        job.get("additionalPlain"),
        job.get("description"),
        job.get("opening"),
    ]
    list_text = []
    for item in job.get("lists", []) or []:
        if isinstance(item, dict):
            list_text.extend([str(item.get("text") or ""), str(item.get("content") or "")])
    raw = " ".join(str(value) for value in fields + list_text if value)
    raw = re.sub(r"<[^>]*>", " ", raw)
    return re.sub(r"\s+", " ", html.unescape(raw)).strip()


def extract_skill_terms(text: str) -> list[str]:
    lowered = text.lower()
    return [term for term in SEARCH_SKILL_TERMS if term.lower() in lowered]


def infer_workplace(job: dict[str, Any]) -> str:
    # The published workplaceType is authoritative when present; use a
    # remote boolean only as a fallback for other compatible source schemas.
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


COUNTRY_CODE_NAMES = {
    "AT": "Austria", "BE": "Belgium", "BG": "Bulgaria", "CH": "Switzerland",
    "CY": "Cyprus", "CZ": "Czech Republic", "DE": "Germany", "DK": "Denmark",
    "EE": "Estonia", "ES": "Spain", "FI": "Finland", "FR": "France",
    "GB": "United Kingdom", "GR": "Greece", "HR": "Croatia", "HU": "Hungary",
    "IE": "Ireland", "IS": "Iceland", "IT": "Italy", "LT": "Lithuania",
    "LU": "Luxembourg", "LV": "Latvia", "MT": "Malta", "NL": "Netherlands",
    "NO": "Norway", "PL": "Poland", "PT": "Portugal", "RO": "Romania",
    "SE": "Sweden", "SI": "Slovenia", "SK": "Slovakia", "TR": "Turkey",
    "UA": "Ukraine", "US": "United States", "CA": "Canada", "AU": "Australia",
    "NZ": "New Zealand", "SG": "Singapore", "JP": "Japan", "IN": "India"
}


def pick_location(job: dict[str, Any], adapter: str) -> str:
    categories = job.get("categories") if isinstance(job.get("categories"), dict) else {}
    locations = [categories.get("location")]
    for item in categories.get("allLocations", []) or []:
        if isinstance(item, dict):
            locations.append(item.get("location") or item.get("name"))
        else:
            locations.append(item)
    return " · ".join(dict.fromkeys(str(value).strip() for value in locations if value))


def pick_country(job: dict[str, Any]) -> str:
    country = str(job.get("country") or "").strip()
    if not country:
        return ""
    return COUNTRY_CODE_NAMES.get(country.upper(), country)


def pick_title(job: dict[str, Any]) -> str:
    return str(job.get("text") or job.get("title") or "").strip()


def pick_url(job: dict[str, Any]) -> str:
    return str(job.get("hostedUrl") or job.get("applyUrl") or "")


def normalize_job(source: dict[str, Any], job: dict[str, Any], checked_at: str, old: dict[str, Any] | None = None) -> dict[str, Any] | None:
    adapter = source["adapter"].lower()
    if adapter not in {"lever", "teamtailor_xml", "personio_xml"}:
        return None
    title = pick_title(job)
    url = pick_url(job)
    record_id = str(job.get("id") or url).strip()
    if not title or not url or not record_id:
        return None

    location = pick_location(job, adapter).strip()
    categories = job.get("categories") if isinstance(job.get("categories"), dict) else {}
    department = str(categories.get("department") or job.get("department") or "")
    team = str(categories.get("team") or job.get("team") or "")
    metadata_context = " ".join([title, department, team, location])
    classification_text = " ".join([metadata_context, description_for_classification(job)])
    position_type = infer_position_type(metadata_context, source.get("name", ""))
    fields = infer_subcategories(classification_text)
    # Public vacancy text is used only to classify and index chemistry-specific
    # skills. It is not retained or republished in the generated vacancy data.
    if not fields:
        return None

    published = parse_datetime(job.get("createdAt"), milliseconds=True)

    workplace = infer_workplace(job)

    stable_key = f"{source['id']}:{record_id}"
    digest = hashlib.sha256(stable_key.encode("utf-8")).hexdigest()[:20]
    old = old or {}
    return {
        "id": digest,
        "title": title,
        "organisation": str(job.get("company") or source["name"]),
        "position_type": position_type,
        "chemistry_subcategories": fields,
        "location": location or "Not specified by employer",
        "country": pick_country(job),
        "workplace_mode": workplace,
        "employment_type": str(job.get("employmentType") or categories.get("commitment") or ""),
        "department": department,
        "team": team,
        "search_terms": list(dict.fromkeys(
            [str(source.get("name") or ""), department, team] + fields + extract_skill_terms(classification_text)
        )),
        "source_id": source["id"],
        "source_name": source.get("source_name", source["name"]),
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
    adapter = source.get("adapter", "").lower()
    if adapter in {"teamtailor_xml", "personio_xml"}:
        feed_url = source.get("feed_url") or os.environ.get(source.get("feed_url_env", ""), "")
        if not feed_url: raise RuntimeError("The authorised partner/employer XML feed URL is not configured.")
        payload = fetch_text(feed_url)
        return parse_teamtailor_feed(payload) if adapter == "teamtailor_xml" else parse_personio_feed(payload, feed_url)
    if adapter != "lever": raise ValueError(f"Unsupported careers source adapter: {adapter}")
    # Lever's public endpoint is paginated. Read every page rather than
    # silently truncating employers with more than 100 active vacancies.
    limit = 100
    skip = 0
    collected: list[dict[str, Any]] = []
    for _ in range(100):
        payload = fetch_json(api_url(source, skip=skip, limit=limit))
        if not isinstance(payload, list):
            raise RuntimeError("Lever returned an unexpected response instead of a postings list.")
        page = [item for item in payload if isinstance(item, dict)]
        collected.extend(page)
        if len(payload) < limit:
            return collected
        skip += len(payload)
    raise RuntimeError("Lever pagination exceeded the safety limit of 10,000 postings.")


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

    registered_sources = registry.get("public_api_sources", []) + registry.get("partner_feed_sources", []) + registry.get("employer_authorised_feeds", [])
    for source in registered_sources:
        if not source.get("enabled", True): continue
        adapter = source.get("adapter", "").lower()
        feed_url = source.get("feed_url") or os.environ.get(source.get("feed_url_env", ""), "")
        if adapter in {"teamtailor_xml", "personio_xml"} and not feed_url:
            source_status.append({"id": source["id"], "name": source["name"], "adapter": adapter, "careers_url": source.get("careers_url", ""), "checked_at": checked_at, "status": "not_configured", "item_count": 0, "error": None, "last_success_at": previous_sources.get(source["id"], {}).get("last_success_at")})
            continue
        if feed_url: source = {**source, "feed_url": feed_url}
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
