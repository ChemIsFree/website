# ChemIsFree Careers Aggregator - implementation blueprint

## Product goal

A chemistry-first discovery platform for funded PhD positions, postdoctoral fellowships, academic research roles and industry jobs across chemistry, pharmaceutical science and drug discovery. It should reduce fragmented searching without claiming that every vacancy on the internet is indexed.

The primary record should be a concise, searchable summary with a direct link to the employer's original vacancy. Do not copy complete job descriptions unless the source agreement explicitly permits republication.

## Feasibility and source policy

The engineering difficulty is moderate; source permissions, coverage, reliable dates and maintenance are the harder parts.

### Source access modes

- public_api: documented public job-board API, used only for publicly listed postings and within the provider's terms. Candidate adapters: Greenhouse Job Board API, Lever Postings API and Ashby Public Job Posting API.
- partner_feed: source owner or employer supplies an approved feed, export or integration. Prefer this for EURAXESS, university portals and job-board partners.
- link_only: show a search link to the original platform; do not harvest or republish its listing content.
- manual_submission: employer or community member submits a vacancy with a source URL; verify before publishing and expire automatically.

### Source-specific rules

- LinkedIn: link out to user-run searches only. Do not crawl, scrape, automate, copy or republish LinkedIn listings. LinkedIn's prohibited-software guidance expressly bans crawlers and scraping.
- FindAPhD: use a written data agreement or a provider-approved integration. FindAPhD CONNECT is documented as an institution-facing integration for an institution's own listings; it is not assumed to be a general-purpose vacancy extraction API.
- Academic Positions and jobs.ac.uk: keep as link-only sources unless written permission for aggregation and republication is obtained; their published terms restrict copying/reuse of site material.
- EURAXESS: the vacancy database is updated daily. Its published XML feed documentation describes employer-side submission/import, not a general public search API. Request a permitted data integration or use link-out search until one is agreed.
- Greenhouse, Lever and Ashby: implement adapters for their documented public posting APIs. Display only public/listed posts, preserve employer attribution and the canonical application link. Confirm provider and employer terms before adding a company board to the registry.
- Workday and other enterprise career portals: do not rely on undocumented endpoints or bypass controls. Use an official partner interface, employer-provided feed, documented API or link-only search.

Official references:
- LinkedIn prohibited software: https://www.linkedin.com/help/linkedin/answer/a1341387/prohibited-software-and-extensions
- Greenhouse Job Board API: https://docs.greenhouse.io/job-board.html
- Lever Postings API: https://hire.lever.co/developer/documentation
- Ashby public job board API: https://developers.ashbyhq.com/docs/public-job-posting-api
- EURAXESS vacancies: https://eures.europa.eu/eures-services/help-and-support_en
- FindAPhD CONNECT: https://knowledge.findauniversity.com/knowledge/findaphd/products/connect
- Academic Positions terms: https://academicpositions.com/terms-of-use
- jobs.ac.uk terms: https://www.jobs.ac.uk/legal/terms-and-conditions

## Chemistry-first taxonomy

### Position type
- Funded PhD / doctoral researcher
- Industrial PhD / doctoral network
- Postdoctoral researcher / fellow
- Research associate / research assistant
- Staff scientist / core-facility scientist
- Academic faculty / lecturer (include only chemistry-relevant roles)
- Industry scientist / research scientist
- Medicinal chemist / synthetic chemist / analytical chemist
- Computational scientist / cheminformatician / molecular modeller
- Process / scale-up / CMC scientist
- QC / QA / regulatory / analytical development
- Internship / placement / graduate programme / technician

### Research and professional subcategories
- Medicinal chemistry and drug design
- Organic and synthetic chemistry
- Inorganic and organometallic chemistry
- Analytical chemistry and spectroscopy
- Computational chemistry, cheminformatics and molecular modelling
- Chemical biology, bioconjugation and chemical proteomics
- Pharmaceutical sciences, pharmaceutics and formulation
- Process chemistry, scale-up and manufacturing science
- Physical, theoretical and quantum chemistry
- Catalysis and reaction engineering
- Materials, polymers, nanomaterials and surface chemistry
- Biochemistry, structural biology and protein science
- Pharmacology, toxicology and DMPK / ADME
- Bioinformatics and scientific data science
- Quality, regulatory affairs and CMC

A vacancy may map to multiple subcategories. Preserve the source's original department and job title alongside ChemIsFree's classification.

## Normalised vacancy schema

Required fields:
- id: stable ID derived from source ID and employer
- title
- organisation
- position_type
- chemistry_subcategories[]
- location_label
- country_code when known
- workplace_mode: onsite, hybrid, remote, field, not_disclosed
- source_id and source_name
- source_record_id
- canonical_url and apply_url
- first_seen_at, last_seen_at and source_checked_at
- publication_date only when explicitly supplied
- deadline only when explicitly supplied or verified from the original advert
- deadline_source: structured_field, verified_page, not_disclosed
- status: open, closed, expired, withdrawn, unverified

Optional fields when the employer/source explicitly provides them:
- description excerpt, contract type, salary range/currency, funding/stipend, duration, visa eligibility, remote constraints, language requirements, required qualifications, application materials, contact/PI and project identifiers.

Do not infer a closing date from the publication date, a typical hiring period or an expired search result. Do not classify a role as fully remote from a location string alone.

## Deadline presentation

All dates are stored in ISO 8601 form. Display the exact closing date and remaining time in the visitor's local time zone when the source provides a time; if only a date is provided, state that it is a date-only deadline.

- Green: more than 7 days remaining.
- Orange: 4-7 days remaining.
- Red: 0-3 days remaining.
- Grey / no badge: no confirmed deadline published.
- Expired: remove from active results or move to an archive; never show as open.

The red state should be triggered for 72 hours or less, not for an estimated date. Keep the colour accompanied by text and the exact date for accessibility.

## Update and quality-control pipeline

1. Run scheduled ingestion at least every 48 hours; daily is preferred for active sources.
2. Fetch only approved sources and only listed/public jobs.
3. Normalise title, organisation, country, location, workplace mode, role type and dates.
4. Deduplicate using source ID/canonical URL first, then conservative title + organisation + location matching. Keep source provenance for merged records.
5. Confirm the original application page is still live. Mark removed/closed jobs as withdrawn after a second check or explicit source closure.
6. Recalculate deadline status at render time; never store the colour as permanent data.
7. Record source check timestamps and ingestion errors; show stale-source warnings rather than silently presenting old listings.
8. Keep an audit trail for corrections and manual submissions.

## User-facing filters

- Position type: PhD, Postdoc, industry, academic/research staff, internship/technician.
- Chemistry subcategory: multi-select.
- Location: continent, country, region/city; allow remote-only and relocation-friendly filters.
- Workplace: remote, hybrid, on-site, not disclosed.
- Deadline: any, closing soon, no deadline stated.
- Funding/salary: funded only, salary disclosed, salary range.
- Experience: student, early-career, experienced.
- Source: employer, university, research institute, job board.

## Initial release strategy

1. Launch the schema, source registry and deadline logic with a small set of approved employer ATS feeds.
2. Add chemistry-focused university and institute portals with permission or published feeds.
3. Contact FindAPhD, EURAXESS, Nature Careers and other aggregators for permitted integrations.
4. Offer link-only searches for platforms whose terms prohibit republishing.
5. Expand large pharmaceutical employers one verified careers portal at a time; never label a source as covered until its feed is tested.

## Existing services and differentiation

There are already daily or broad academic/research job aggregators, including PhDScanner / PostdocScanner, SciFind and Owlindex. ChemIsFree should not claim that no alternatives exist. Its potential distinction is a chemistry-first taxonomy spanning academic and industry roles, clear source provenance, deadline quality, remote/on-site and geographic filters, and direct connection to relevant scientific fields and career-stage guidance.
