# ChemIsFree Careers Search — collection and source policy

## Product behaviour

The Careers page combines two complementary discovery routes:

1. **Collected employer vacancies** from registered, public job-board APIs. These are concise vacancy records with a direct employer application link, source provenance and collection timestamp.
2. **Query-specific external searches** for platforms whose listings are not available through a verified public feed or approved republication agreement. ChemIsFree passes the user's keywords, role type, chemistry area and location into those searches. LinkedIn receives a native Jobs search URL; other providers use a domain-restricted web search until a stable, documented provider search URL or approved integration is verified.

External search results remain on their original platforms. They are not represented as ChemIsFree-verified vacancy cards.

## Access and permission model

A website being publicly visible, having a permissive-looking `robots.txt`, or being technically easy to parse does not itself grant permission to republish job listings. ChemIsFree does not bypass login walls, anti-bot controls, rate limits or access restrictions. We do not copy complete job descriptions. Before adding a source to automated collection, record its official API/feed documentation or written permission and review any applicable provider and employer terms.

### Automated public API sources

The first implementation uses the **Ashby Public Job Posting API** and **Lever Postings API**, documented ways to retrieve published vacancies from a specific employer job board. Board identifiers in `data/careers-sources.json` were taken from canonical public vacancy URLs found during source verification.

Initial Ashby employer boards:
- Proxima
- Axiom Bio
- Topos Bio
- Inductive Bio
- Stealth - AI x Bio
- Novogaia
- Edison Scientific
- Boltz
- SandboxAQ

Initial Lever employer boards:
- Tahoe Therapeutics
- Kimia Therapeutics
- Psivant Therapeutics
- Enveda
- August Bioservices
- Alector
- Retro Biosciences
- OTI Lumionics
- GenBio AI

A registered board may return zero current vacancies; this is a normal result and does not imply the company is no longer monitored. Some boards contain roles outside chemistry; the collector only publishes records that can be classified from public title, department, team or location metadata. Each feed is checked independently. The registry is an auditable allow-list, not a crawler that discovers arbitrary websites.

The collector implements adapters for these documented public endpoints. The initial allow-list has verified Ashby and Lever boards; Greenhouse is ready as an adapter but no employer board is enabled until a specific canonical vacancy page and board identifier have been verified:
- Greenhouse Job Board API: https://developers.greenhouse.io/job-board.html
- Lever Postings API: https://github.com/lever/postings-api
- Ashby Public Job Posting API: https://developers.ashbyhq.com/docs/public-job-posting-api

Use only public/listed records returned by the employer's board. Display only the concise metadata required for search and filtering, preserve the original application URL, and do not republish a full description unless an applicable agreement explicitly allows it.

### External search / partner-request sources

| Source | Current handling | Reason |
|---|---|---|
| LinkedIn Jobs | Native query-specific search link only | LinkedIn prohibits unauthorised crawlers, bots, scraping and copying of service data. Use only its official APIs or approved partner pathways if a future integration is obtained. |
| EURAXESS | Query-specific external search link; request approved integration | EURAXESS provides a large public research vacancy search, but the reviewed material did not establish a general public third-party vacancy API or permission to republish its database. Its documented XML functionality is employer-side. |
| EFMC Job Portal | Query-specific external search link; invite vacancy submissions and seek syndication | The portal is directly relevant to medicinal chemistry and chemical biology and accepts free job/PhD/postdoc submissions, subject to secretariat review. No public vacancy API was verified. |
| FindAPhD | Query-specific external search link; request data agreement | FindAPhD CONNECT is an institution-facing integration for an institution's own listings, not a general-purpose public feed for external aggregators. |
| Nature Careers | Query-specific external search link; request permission | The terms reviewed prohibit systematic extraction, scraping or harvesting at scale and reproduction/redistribution outside permitted use. |
| Science Careers | Query-specific external search link; request integration | No public vacancy feed or third-party republication permission was verified. |
| jobs.ac.uk | Query-specific external search link; verify any advertised RSS before use | No current third-party vacancy feed with clear republication permission was verified. |
| Academic Positions | Query-specific external search link; request permission | No approved external vacancy feed was verified. |
| EuroPharmaJobs | Query-specific external search link; request permission | Its public search page is useful for European pharma vacancies, but no public API/feed or republication permission was verified. |
| ACS Career Navigator / C&EN Jobs | Query-specific external search link | A chemistry career resource; no third-party vacancy feed or republication permission was verified. |
| Chemistry World Careers | Query-specific external search link | Chemistry World publishes RSS feeds for its editorial content, including a Careers feed. The feed was not verified as an individual vacancy feed, and RSS availability alone does not grant republication rights. |
| PhDScanner / PostdocScanner | Query-specific external search link | Useful discovery benchmarks; no public API or republication permission was verified. |
| Organic Chemistry Portal Jobs | Query-specific external search link | A specialist discovery route; no public vacancy feed or republication permission was verified. |

Useful source references:
- LinkedIn prohibited software and approved pathways: https://www.linkedin.com/help/linkedin/answer/a1341387/prohibited-software-and-extensions
- EURAXESS vacancy search: https://euraxess.ec.europa.eu/jobs/search
- EFMC Job Portal and submission form: https://www.efmc.info/jobportal and https://www.efmc.info/medicinal-chemistry-job-form
- FindAPhD CONNECT: https://knowledge.findauniversity.com/knowledge/findaphd/products/connect
- Nature terms: https://www.nature.com/info/terms-and-conditions
- Chemistry World RSS directory: https://www.chemistryworld.com/rss
- Nature Careers search guidance: https://support.nature.com/en/support/solutions/articles/6000210956-search-for-vacancies-on-the-nature-careers-website
- EuroPharmaJobs: https://www.europharmajobs.com/

**Permission status is intentionally conservative.** A source stays link-only unless its own documentation or a written agreement supports automated access and the intended display/reuse. A search link may still take users to the platform's public search experience or a domain-restricted search for matching indexed pages.

## Chemistry-first taxonomy

### Position type
- Funded PhD / doctoral researcher / industrial PhD
- Postdoctoral researcher / fellow
- Research associate / research assistant / staff scientist
- Academic faculty / lecturer (chemistry-relevant roles)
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

A vacancy may map to multiple subcategories. Preserve the employer's original title, department and team alongside ChemIsFree's classification. Initial classification is keyword-based and should be treated as a discovery aid, not a scientific judgement; source metadata and original title remain visible.

## Normalised vacancy schema

Required fields:
- `id`: stable hash derived from source ID and employer record ID
- `title`, `organisation`, `position_type`
- `chemistry_subcategories[]`
- `location`, `country` only when explicitly available
- `workplace_mode`: remote, hybrid, onsite, not_disclosed
- `employment_type`, `department`, `team` where supplied
- `source_id`, `source_name`, `source_record_id`
- `source_url`, `canonical_url`, `apply_url`
- `first_seen_at`, `last_seen_at`, `source_checked_at`
- `published_at` only when the source explicitly supplies it
- `deadline` only when explicitly supplied or verified from the original advert
- `deadline_source`: structured_field, verified_page, not_disclosed
- `status`: open, unverified, withdrawn

Do not infer a deadline from the publication date, a typical hiring period or an expired search result. Do not classify a role as fully remote from a location string alone. No full job-description text is copied into the initial feed.

## Collection and deployment schedule

1. GitHub Actions runs the allow-listed collectors once per day; manual dispatch is available.
2. Each source is fetched through its provider's public job-board endpoint with a timeout and bounded retries.
3. Normalise title, organisation, location, role, chemistry subcategory, workplace type and explicit publication date.
4. Deduplicate exact canonical application URLs; keep source provenance where records converge.
5. On one successful feed response that no longer includes a previously indexed role, mark it unverified. Only mark it withdrawn after a second successful consecutive miss. A failed request never closes jobs.
6. If all registered sources fail, exit without overwriting the last successful data file.
7. Commit the updated `data/careers.json`. A `workflow_run` trigger starts the Pages deployment after the collector finishes; the existing hourly deployment schedule remains a fallback.
8. The page shows the last collection date, successful/total feed count and per-listing source-check date.

## Deadline presentation

All dates are stored in ISO 8601 form. Display the exact closing date and remaining time in the visitor's local time zone when a time is supplied; if only a date is provided, state that it is date-only.

- Green: more than 7 days remaining.
- Orange: 4–7 days remaining.
- Red: 0–3 days remaining.
- Grey: no confirmed deadline.
- Expired: excluded from active results.

The deadline colour is computed in the browser; it is not stored as permanent source data. The original vacancy page remains authoritative.

## User-facing filters and external searches

- Keyword / role title
- Position type: PhD, postdoc, industry job, academic/research staff, internship
- Chemistry subcategory
- Location text (country, region, city or continent)
- Workplace mode: remote, hybrid or on-site

When a user searches, the same keyword, position type, chemistry area and location are passed to:
- a native LinkedIn Jobs search URL; and
- domain-restricted searches for EURAXESS, EFMC, FindAPhD, Nature Careers, Science Careers, jobs.ac.uk, Academic Positions, EuroPharmaJobs, ACS Career Navigator, Chemistry World, PhDScanner, PostdocScanner and Organic Chemistry Portal.

This is a discovery fallback, not an assertion that the external platform supports a direct query API. If a provider documents a stable native query URL in future, its link builder can be updated independently.

## Expansion and contribution

- Add an employer ATS board only after confirming the company's canonical public vacancy page and corresponding documented provider endpoint.
- Expand the allow-list with additional verified Greenhouse boards; continue adding Lever and Ashby employers only after their canonical public job pages and board identifiers are checked.
- Contact EFMC, EURAXESS, FindAPhD, Nature Careers and other specialist platforms about data-sharing/partner feeds.
- Invite universities, research groups and employers to submit their own vacancies, with source URL, explicit deadline and review before publication.
- Measure coverage against real external searches before claiming completeness. Never market the board as indexing every vacancy on the internet.

## Differentiation

ChemIsFree's potential distinction is a chemistry-first taxonomy spanning academic and industry roles, clear source provenance, deadline quality, remote/on-site and geographic filters, and direct connection to relevant scientific fields and career-stage guidance. The platform should prefer a smaller current and traceable dataset over a large, stale or unlawfully copied repository.
