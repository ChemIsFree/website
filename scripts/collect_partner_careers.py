#!/usr/bin/env python3
"""Collect chemistry-relevant vacancies from Adzuna and Jooble APIs.

The adapters are opt-in through GitHub Actions secrets. No HTML scraping is
performed. Adzuna and Jooble are queried only in configured country markets;
Jooble requires a separate key for each country domain.
"""
from __future__ import annotations

import hashlib
import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from collect_careers import (
    extract_skill_terms,
    infer_position_type,
    infer_subcategories,
    parse_datetime,
    utc_now,
)

ROOT = Path(__file__).resolve().parents[1]
OUTPUT_PATH = ROOT / "data" / "careers.json"
TIMEOUT_SECONDS = 35
USER_AGENT = "ChemIsFree-CareersCollector/1.0 (+https://github.com/ChemIsFree/website)"
ADZUNA_QUERY = "chemist OR chemistry OR chemical OR pharmaceutical OR medicinal chemistry"
JOOBLE_QUERY = "chemist chemistry pharmaceutical medicinal chemistry"

ADZUNA_MARKETS = {
    "at": "Austria", "au": "Australia", "be": "Belgium", "br": "Brazil",
    "ca": "Canada", "de": "Germany", "es": "Spain", "fr": "France",
    "gb": "United Kingdom", "in": "India", "it": "Italy", "mx": "Mexico",
    "nl": "Netherlands", "nz": "New Zealand", "pl": "Poland", "ru": "Russia",
    "sg": "Singapore", "us": "United States", "za": "South Africa",
}
ADZUNA_DOMAINS = {
    "at": "at", "au": "com.au", "be": "be", "br": "com.br",
    "ca": "ca", "de": "de", "es": "es", "fr": "fr",
    "gb": "co.uk", "in": "co.in", "it": "it", "mx": "com.mx",
    "nl": "nl", "nz": "co.nz", "pl": "pl", "ru": "ru",
    "sg": "com.sg", "us": "com", "za": "co.za",
}
JOOBLE_DOMAINS = {
    "us": "jooble.org", "gb": "uk.jooble.org", "uk": "uk.jooble.org",
    "de": "de.jooble.org", "fr": "fr.jooble.org", "es": "es.jooble.org",
    "it": "it.jooble.org", "nl": "nl.jooble.org", "be": "be.jooble.org",
    "at": "at.jooble.org", "ch": "ch.jooble.org", "pl": "pl.jooble.org",
    "pt": "pt.jooble.org", "ie": "ie.jooble.org", "se": "se.jooble.org",
    "no": "no.jooble.org", "dk": "dk.jooble.org", "fi": "fi.jooble.org",
    "gr": "gr.jooble.org", "ro": "ro.jooble.org", "hu": "hu.jooble.org",
    "cz": "cz.jooble.org", "sk": "sk.jooble.org", "bg": "bg.jooble.org",
    "hr": "hr.jooble.org", "si": "si.jooble.org", "lt": "lt.jooble.org",
    "lv": "lv.jooble.org", "ee": "ee.jooble.org", "ua": "ua.jooble.org",
    "ca": "ca.jooble.org", "au": "au.jooble.org", "in": "in.jooble.org",
    "za": "za.jooble.org", "br": "br.jooble.org", "mx": "mx.jooble.org",
    "sg": "sg.jooble.org",
}
COUNTRY_NAMES = {
    **ADZUNA_MARKETS, "ch": "Switzerland", "gr": "Greece", "ro": "Romania",
    "se": "Sweden", "no": "Norway", "dk": "Denmark", "fi": "Finland",
    "ie": "Ireland", "pt": "Portugal", "hu": "Hungary", "cz": "Czechia",
    "sk": "Slovakia", "bg": "Bulgaria", "hr": "Croatia", "si": "Slovenia",
    "lt": "Lithuania", "lv": "Latvia", "ee": "Estonia", "ua": "Ukraine",
}


def load_json(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def save_json(path: Path, data: Any) -> None:
    temporary = path.with_suffix(".json.tmp")
    with temporary.open("w", encoding="utf-8") as handle:
        json.dump(data, handle, ensure_ascii=False, indent=2)
        handle.write("\n")
    temporary.replace(path)


def fetch_json(url: str, method: str = "GET", body: dict[str, Any] | None = None) -> Any:
    headers = {"User-Agent": USER_AGENT, "Accept": "application/json"}
    data = None
    if body is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(body).encode("utf-8")
    request = Request(url, headers=headers, data=data, method=method)
    with urlopen(request, timeout=TIMEOUT_SECONDS) as response:
        return json.loads(response.read().decode("utf-8"))


def json_secret(name: str) -> dict[str, str]:
    raw = os.getenv(name, "").strip()
    if not raw:
        return {}
    value = json.loads(raw)
    if not isinstance(value, dict):
        raise ValueError(f"{name} must be a JSON object.")
    return {str(key).lower(): str(secret).strip() for key, secret in value.items() if secret}


def adzuna_url(country: str, app_id: str, app_key: str, page: int = 1) -> str:
    if country not in ADZUNA_MARKETS:
        raise ValueError(f"Unsupported Adzuna country code: {country}")
    params = {
        "app_id": app_id, "app_key": app_key, "results_per_page": 50,
        "what": ADZUNA_QUERY, "content-type": "application/json",
    }
    return f"https://api.adzuna.com/v1/api/jobs/{country}/search/{page}?{urlencode(params)}"


def jooble_url(country: str, api_key: str, domain_overrides: dict[str, str] | None = None) -> str:
    domains = {**JOOBLE_DOMAINS, **(domain_overrides or {})}
    domain = domains.get(country)
    if not domain:
        raise ValueError(f"No Jooble regional domain configured for country code: {country}")
    return f"https://{domain}/api/{api_key}"


def normalise_job(provider: str, country: str, raw: dict[str, Any], checked_at: str) -> dict[str, Any] | None:
    if provider == "adzuna":
        title = str(raw.get("title") or "").strip()
        company = raw.get("company") if isinstance(raw.get("company"), dict) else {}
        location_data = raw.get("location") if isinstance(raw.get("location"), dict) else {}
        location = str(location_data.get("display_name") or "").strip()
        description = str(raw.get("description") or "")
        category = raw.get("category") if isinstance(raw.get("category"), dict) else {}
        context = " ".join([title, str(category.get("label") or ""), description])
        url = str(raw.get("redirect_url") or raw.get("adref") or "").strip()
        record_id = str(raw.get("id") or url).strip()
        organisation = str(company.get("display_name") or "Employer not specified").strip()
        published = parse_datetime(raw.get("created"))
        source_name = "Adzuna"
        source_url = f"https://www.adzuna.{ADZUNA_DOMAINS[country]}"
        apply_url = url
        employment = str(raw.get("contract_type") or raw.get("contract_time") or "")
        provider_url = source_url
    elif provider == "jooble":
        title = str(raw.get("title") or "").strip()
        context = " ".join([title, str(raw.get("snippet") or ""), str(raw.get("type") or "")])
        url = str(raw.get("link") or "").strip()
        record_id = str(raw.get("id") or url).strip()
        organisation = str(raw.get("company") or "Employer not specified").strip()
        location = str(raw.get("location") or "").strip()
        published = parse_datetime(raw.get("updated"))
        source_name = f"Jooble · {COUNTRY_NAMES.get(country, country.upper())}"
        source_url = f"https://{JOOBLE_DOMAINS.get(country, country + '.jooble.org')}"
        apply_url = url
        employment = str(raw.get("type") or "")
        provider_url = source_url
    else:
        raise ValueError(f"Unsupported provider: {provider}")

    if not title or not url or not record_id:
        return None
    fields = infer_subcategories(context)
    if not fields:
        return None

    source_id = f"{provider}-{country}"
    digest = hashlib.sha256(f"{source_id}:{record_id}".encode("utf-8")).hexdigest()[:20]
    return {
        "id": digest,
        "title": title,
        "organisation": organisation,
        "position_type": infer_position_type(title, organisation),
        "chemistry_subcategories": fields,
        "location": location or COUNTRY_NAMES.get(country, "Location not specified"),
        "country": COUNTRY_NAMES.get(country, country.upper()),
        "workplace_mode": "not_disclosed",
        "employment_type": employment,
        "department": "",
        "team": "",
        "search_terms": list(dict.fromkeys(fields + extract_skill_terms(context))),
        "source_id": source_id,
        "source_name": source_name,
        "source_record_id": record_id,
        "source_url": source_url,
        "canonical_url": url,
        "apply_url": apply_url,
        "published_at": published,
        "deadline": None,
        "deadline_source": "not_disclosed",
        "first_seen_at": checked_at,
        "last_seen_at": checked_at,
        "source_checked_at": checked_at,
        "status": "open",
        "missing_successes": 0,
        "provider": provider,
        "provider_attribution_url": provider_url if provider == "adzuna" else None,
    }


def adzuna_jobs(country: str, app_id: str, app_key: str) -> list[dict[str, Any]]:
    payload = fetch_json(adzuna_url(country, app_id, app_key))
    results = payload.get("results", []) if isinstance(payload, dict) else []
    if not isinstance(results, list):
        raise RuntimeError("Adzuna returned an unexpected results payload.")
    return [job for job in results if isinstance(job, dict)]


def jooble_jobs(country: str, api_key: str, domain_overrides: dict[str, str] | None = None) -> list[dict[str, Any]]:
    payload = fetch_json(
        jooble_url(country, api_key, domain_overrides),
        method="POST",
        body={"keywords": JOOBLE_QUERY, "location": COUNTRY_NAMES.get(country, country.upper()),
              "page": 1, "ResultOnPage": 50, "companysearch": False},
    )
    jobs = payload.get("jobs", []) if isinstance(payload, dict) else []
    if not isinstance(jobs, list):
        raise RuntimeError("Jooble returned an unexpected jobs payload.")
    return [job for job in jobs if isinstance(job, dict)]


def process_source(
    provider: str, country: str, fetcher: Any, previous_items: dict[str, dict[str, Any]],
    checked_at: str,
) -> tuple[dict[str, Any], int]:
    source_id = f"{provider}-{country}"
    source_name = f"{provider.title()} · {COUNTRY_NAMES.get(country, country.upper())}"
    status: dict[str, Any] = {
        "id": source_id, "name": source_name, "adapter": provider,
        "careers_url": "", "checked_at": checked_at, "status": "error",
        "item_count": 0, "error": None, "last_success_at": None,
    }
    raw_jobs = fetcher()
    status["status"] = "success"
    status["item_count"] = len(raw_jobs)
    status["last_success_at"] = checked_at
    seen: set[str] = set()
    for raw in raw_jobs:
        item = normalise_job(provider, country, raw, checked_at)
        if not item:
            continue
        item_id = item["id"]
        seen.add(item_id)
        old = previous_items.get(item_id, {})
        item["first_seen_at"] = old.get("first_seen_at") or checked_at
        previous_items[item_id] = item
    for item_id, old in list(previous_items.items()):
        if old.get("source_id") != source_id or item_id in seen:
            continue
        misses = int(old.get("missing_successes", 0)) + 1
        old["missing_successes"] = misses
        old["source_checked_at"] = checked_at
        old["status"] = "withdrawn" if misses >= 2 else "unverified"
    return status, len(seen)


def collect() -> dict[str, Any]:
    data = load_json(OUTPUT_PATH, {"schema_version": 1, "items": [], "sources_checked": []})
    if not isinstance(data, dict):
        raise RuntimeError("Existing careers data is not a JSON object.")
    items = data.get("items", [])
    previous_items = {item["id"]: item for item in items if isinstance(item, dict) and item.get("id")}
    all_previous_status = [item for item in data.get("sources_checked", []) if isinstance(item, dict)]
    existing_status = [item for item in all_previous_status if not str(item.get("id", "")).startswith(("adzuna-", "jooble-")) and item.get("id") not in ("adzuna", "jooble")]
    previous_status = {item.get("id"): item for item in all_previous_status if item.get("id")}
    checked_at = utc_now()
    statuses: list[dict[str, Any]] = []

    app_id, app_key = os.getenv("ADZUNA_APP_ID", "").strip(), os.getenv("ADZUNA_APP_KEY", "").strip()
    if app_id and app_key:
        markets = [code.strip().lower() for code in (os.getenv("ADZUNA_COUNTRIES") or ",".join(ADZUNA_MARKETS)).split(",") if code.strip()]
        for country in markets:
            old_status = previous_status.get(f"adzuna-{country}", {})
            try:
                status, _ = process_source(
                    "adzuna", country,
                    lambda c=country: adzuna_jobs(c, app_id, app_key),
                    previous_items, checked_at,
                )
            except Exception as exc:
                status = {"id": f"adzuna-{country}", "name": f"Adzuna · {COUNTRY_NAMES.get(country, country.upper())}",
                          "adapter": "adzuna", "careers_url": "", "checked_at": checked_at,
                          "status": "error", "item_count": 0, "error": str(exc)[:500],
                          "last_success_at": old_status.get("last_success_at")}
            statuses.append(status)
    else:
        statuses.append({"id": "adzuna", "name": "Adzuna", "adapter": "adzuna", "status": "not_configured",
                         "item_count": 0, "checked_at": checked_at, "error": "ADZUNA_APP_ID / ADZUNA_APP_KEY not configured."})

    jooble_keys = json_secret("JOOBLE_API_KEYS")
    try:
        domain_overrides = json_secret("JOOBLE_DOMAIN_OVERRIDES")
    except Exception:
        domain_overrides = {}
    if jooble_keys:
        for country, key in sorted(jooble_keys.items()):
            old_status = previous_status.get(f"jooble-{country}", {})
            try:
                status, _ = process_source(
                    "jooble", country,
                    lambda c=country, k=key: jooble_jobs(c, k, domain_overrides),
                    previous_items, checked_at,
                )
            except Exception as exc:
                status = {"id": f"jooble-{country}", "name": f"Jooble · {COUNTRY_NAMES.get(country, country.upper())}",
                          "adapter": "jooble", "careers_url": "", "checked_at": checked_at,
                          "status": "error", "item_count": 0, "error": str(exc)[:500],
                          "last_success_at": old_status.get("last_success_at")}
            statuses.append(status)
    else:
        statuses.append({"id": "jooble", "name": "Jooble", "adapter": "jooble", "status": "not_configured",
                         "item_count": 0, "checked_at": checked_at, "error": "JOOBLE_API_KEYS not configured."})

    # Deduplicate cross-provider matches by canonical destination while
    # retaining the additional source names for provenance.
    deduplicated: dict[str, dict[str, Any]] = {}
    for item in previous_items.values():
        key = item.get("canonical_url") or item.get("id")
        if key not in deduplicated:
            deduplicated[key] = item
            item.setdefault("additional_sources", [])
        else:
            existing = deduplicated[key]
            name = item.get("source_name")
            if name and name != existing.get("source_name") and name not in existing["additional_sources"]:
                existing["additional_sources"].append(name)
            # If a match is also present in Adzuna, retain its mandatory
            # attribution even when another provider's record wins deduplication.
            if item.get("provider") == "adzuna" and item.get("provider_attribution_url"):
                existing["provider"] = "adzuna"
                existing["provider_attribution_url"] = item["provider_attribution_url"]
    data["items"] = sorted(deduplicated.values(), key=lambda item: item.get("published_at") or item.get("first_seen_at") or "", reverse=True)
    data["sources_checked"] = existing_status + statuses
    data["generated_at"] = checked_at
    data["notice"] = "Employer vacancies collected from public job-board APIs. Always confirm the application status on the original vacancy page."
    save_json(OUTPUT_PATH, data)
    return data


if __name__ == "__main__":
    try:
        result = collect()
        successes = sum(item.get("status") == "success" for item in result["sources_checked"])
        configured = sum(item.get("status") == "not_configured" for item in result["sources_checked"])
        print(f"Partner collection complete: {len(result['items'])} total vacancies; {successes} source markets succeeded; {configured} adapter(s) awaiting credentials.")
    except Exception as exc:
        print(f"Partner careers collection failed: {exc}", file=sys.stderr)
        raise
