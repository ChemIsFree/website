# ChemIsFree Careers Search — collection and source policy

## Product behaviour

The Careers page combines two complementary discovery routes:

1. **Collected employer vacancies** from registered, public job-board APIs. These are concise vacancy records with a direct employer application link, source provenance and collection timestamp.
2. **Query-specific external searches** for platforms whose listings are not available through a verified public feed or approved republication agreement. ChemIsFree passes the user's keywords, role type, chemistry area and location into those searches. LinkedIn receives a native Jobs search URL; other providers use a domain-restricted web search until a stable, documented provider search URL or approved integration is verified.

External search results remain on their original platforms. They are not represented as ChemIsFree-verified vacancy cards.

## Access and permission model

A website being publicly visible, having a permissive-looking `robots.txt`, or being technically easy to parse does not itself grant permission to republish job listings. ChemIsFree does not bypass login walls, anti-bot controls, rate limits or access restrictions. We do not copy complete job descriptions. Before adding a source to automated collection, record its official API/feed documentation or written permission and review any applicable provider and employer terms.

### Automated public API sources

The default automatic collector uses the **Lever Postings API**. Opt-in Adzuna and Jooble API adapters are also implemented, but remain inactive until the required credentials are configured and the account/provider terms permit the intended display. Lever's official documentation describes the endpoint as a public postings API and explicitly states that published job postings are publicly viewable and may be scraped by third parties. It is designed to let organisations build job sites, returns public vacancy records in JSON and supports pagination. ChemIsFree uses the public GET endpoint, not the application-submission API. It stores only concise vacancy metadata and original vacancy/application URLs, not full job descriptions.

Initial Lever employer boards, identified from canonical public job pages:
- Tahoe Therapeutics
- Kimia Therapeutics
- Psivant Therapeutics
- Enveda
- August Bioservices
- Alector
- Retro Biosciences
- OTI Lumionics
- GenBio AI

The board registry is an auditable allow-list, not a crawler that discovers arbitrary websites. A registered board may return zero current vacancies; this is a normal result and does not imply the company is no longer monitored. Some boards contain roles outside chemistry; the collector publishes only records that can be classified from public title, department, team or location metadata. Lever listings are paginated so a large employer board is not silently truncated.

**Ashby is not used for automatic third-party collection.** Its Integration Partners guidance explicitly says that Ashby does not support tools that aggregate postings from its Public Job Postings API. Ashby points prospective partners toward dedicated partner job feeds and its integration-partner process. Until a partnership is approved, ChemIsFree provides query-specific searches on Ashby-hosted employer boards instead.

**Greenhouse is also link-only for now.** Its Job Board API is documented as a way to export an organisation's jobs so that the employer can build its own careers site. We did not verify permission for an independent third-party aggregator to republish those listings. Use query-specific searches or obtain explicit permission first.

Official API / partner references:
- Lever Postings API: https://github.com/lever/postings-api
- Ashby Integration Partners and dedicated partner job feeds: https://developers.ashbyhq.com/docs/integration-partners
- Ashby Public Job Posting API: https://developers.ashbyhq.com/docs/public-job-posting-api
- Greenhouse Job Board API: https://docs.greenhouse.io/job-board.html

Keep employer-board collection on the explicit allow-list. Keep original application links, source provenance and collection dates; do not copy complete job descriptions. Adzuna and Jooble adapters are opt-in and must only be enabled when the relevant API account and terms permit public display.

### External search / partner-request sources

| Source | Current handling | Reason |
|---|---|---|
| LinkedIn Jobs | Native query-specific search link only | LinkedIn prohibits unauthorised crawlers, bots, scraping and copying of service data. Use only its official APIs or approved partner pathways if a future integration is obtained. |
| Ashby-hosted employer boards | Query-specific search link; request approved partner feed | Ashby explicitly says "We don't support tools that aggregate postings from our Job Postings API." and directs job-board partners to dedicated partner feeds / its integration-partner process. |
| Greenhouse-hosted employer boards | Query-specific search link; request permission | The public Job Board API is documented for employers to build their own career sites; no independent third-party aggregation permission was verified. |
| Lever-hosted employer boards | Query-specific search link in addition to the registered employer feeds | Lever explicitly states that publicly viewable published postings may be scraped by third parties. The nine registered employer boards are collected through its public API. |
| EURAXESS | Query-specific external search link; request approved integration | EURAXESS provides a large public research vacancy search, but the reviewed material did not establish a general public third-party vacancy API or permission to republish its database. Its documented XML functionality is employer-side. |
| EFMC Job Portal | Query-specific external search link; invite vacancy submissions and seek syndication | The portal is directly relevant to medicinal chemistry and chemical biology and accepts free job/PhD/postdoc submissions, subject to secretariat review. No public vacancy API was verified. |
| FindAPhD | Query-specific external search link; request data agreement | FindAPhD CONNECT is an institution-facing integration for an institution's own listings, not a general-purpose public feed for external aggregators. |
| Nature Careers | Query-specific external search link; request permission | The terms reviewed prohibit systematic extraction, scraping or harvesting at scale and reproduction/redistribution outside permitted use. |
| Science Careers | Query-specific external search link; request integration | No public vacancy feed or third-party republication permission was verified. |
| jobs.ac.uk | Query-specific external search link; verify any advertised RSS before use | No current third-party vacancy feed with clear republication permission was verified. |
| Academic Positions | Query-specific external search link; request permission | No approved external vacancy feed was verified. |
| EuroPharmaJobs | Query-specific external search link; request permission | Its public search page is useful for European pharma vacancies, but no public API/feed or republication permission was verified. |
| ACS Chemistry Jobs | Query-specific external search link | A dedicated ACS chemistry jobs board with a separate job-search site; no third-party vacancy feed or republication permission was verified. |
| EuroScienceJobs | Query-specific external search link | A European science jobs board with Chemistry, PhD, Postdoc, location and workplace filters; no public third-party vacancy feed or republication permission was verified. |
| Chemistry World Careers | Query-specific external search link | Chemistry World publishes RSS feeds for its editorial content, including a Careers feed. The feed was not verified as an individual vacancy feed, and RSS availability alone does not grant republication rights. |
| PhDScanner / PostdocScanner | Query-specific external search link | Useful discovery benchmarks; no public API or republication permission was verified. |
| Organic Chemistry Portal Jobs | Query-specific external search link | A specialist discovery route; no public vacancy feed or republication permission was verified. |

Useful source references:
- LinkedIn prohibited software and approved pathways: https://www.linkedin.com/help/linkedin/answer/a1341387/prohibited-software-and-extensions
- EURAXESS vacancy search: https://euraxess.ec.europa.eu/jobs/search
- EFMC Job Portal and submission form: https://www.efmc.info/jobportal and https://www.efmc.info/medicinal-chemistry-job-form
- FindAPhD CONNECT: https://knowledge.findauniversity.com/knowledge/findaphd/products/connect
- Nature terms: https://www.nature.com/info/terms-and-conditions
- Ashby integration partner process: https://developers.ashbyhq.com/docs/integration-partners
- Greenhouse Job Board API: https://docs.greenhouse.io/job-board.html
- Lever Postings API: https://github.com/lever/postings-api
- Chemistry World RSS directory: https://www.chemistryworld.com/rss
- Nature Careers search guidance: https://support.nature.com/en/support/solutions/articles/6000210956-search-for-vacancies-on-the-nature-careers-website
- EuroPharmaJobs: https://www.europharmajobs.com/
- ACS Chemistry Jobs: https://chemistryjobs.acs.org/
- EuroScienceJobs search: https://www.eurosciencejobs.com/job_search/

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
- Small-molecule drug discovery and development
- Oligonucleotide and nucleic-acid chemistry
- Quality, regulatory affairs and CMC

A vacancy may map to multiple subcategories. Preserve the employer's original title, department and team alongside ChemIsFree's classification. Initial classification is keyword-based and should be treated as a discovery aid, not a scientific judgement; source metadata and original title remain visible. Lever's public description text is read locally to classify relevant scientific skills and is not included in the exported dataset or republished by ChemIsFree.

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
- domain-restricted searches for EURAXESS, EFMC, FindAPhD, Nature Careers, Science Careers, jobs.ac.uk, Academic Positions, EuroPharmaJobs, ACS Chemistry Jobs, EuroScienceJobs, Chemistry World, PhDScanner, PostdocScanner, Organic Chemistry Portal, Ashby-hosted employer boards and Greenhouse-hosted employer boards.
- a supplementary domain-restricted Lever search, so users can discover Lever-hosted employers beyond the nine currently registered boards.

This is a discovery fallback using **Google domain-restricted searches**; it is not an assertion that the external platform supports a direct query API. If a provider documents a stable native query URL in future, its link builder can be updated independently.

## Expansion and contribution

- Add an employer ATS board only after confirming the company's canonical public vacancy page and corresponding documented provider endpoint.
- Expand the allow-list with additional Lever employer boards after confirming their canonical public postings pages.
- Apply to Ashby's dedicated partner-feed programme before considering Ashby collection.
- Request explicit permission / partner access before using Greenhouse data in an independent aggregator.
- Contact EFMC, EURAXESS, FindAPhD, Nature Careers and other specialist platforms about data-sharing/partner feeds.
- Invite universities, research groups and employers to submit their own vacancies, with source URL, explicit deadline and review before publication.
- Measure coverage against real external searches before claiming completeness. Never market the board as indexing every vacancy on the internet.

## Differentiation

ChemIsFree's potential distinction is a chemistry-first taxonomy spanning academic and industry roles, clear source provenance, deadline quality, remote/on-site and geographic filters, and direct connection to relevant scientific fields and career-stage guidance. The platform should prefer a smaller current and traceable dataset over a large, stale or unlawfully copied repository.


## Adzuna and Jooble API adapters (worldwide configuration)

The partner collector is implemented in \`scripts/collect_partner_careers.py\`. It runs after the Lever collector in the daily GitHub Actions workflow. It uses documented JSON APIs only; it does not scrape the Adzuna or Jooble websites.

### Adzuna

- Configure GitHub Actions repository secrets \`ADZUNA_APP_ID\` and \`ADZUNA_APP_KEY\`.
- Optional repository variable \`ADZUNA_COUNTRIES\` accepts a comma-separated list of Adzuna market codes. If omitted, the collector queries all country markets listed in its \`ADZUNA_MARKETS\` configuration.
- The collector makes one bounded search request per configured country per daily run, requests up to 50 results and publishes only records classified as chemistry-relevant.
- It stores concise metadata and the original Adzuna redirect URL; it does not publish the returned job description.
- Every displayed Adzuna vacancy carries a linked Adzuna attribution label with a minimum 116 × 23 px display area. Listings are refreshed daily; missing records are marked unverified after one successful miss and withdrawn after two successful consecutive misses.
- Adzuna's current API terms state that a free key is intended for evaluation. They also state that public, freely accessible job websites may display listings with attribution and Adzuna links without a commercial licence, while ongoing use must still comply with the account's plan. Confirm the appropriate ongoing plan or written confirmation with Adzuna before relying on the evaluation key for production.

Official references:
- API overview: https://developer.adzuna.com/overview
- Job search endpoint: https://developer.adzuna.com/docs/search
- API terms and attribution requirements: https://developer.adzuna.com/docs/terms_of_service

### Jooble

- Configure the GitHub Actions repository secret \`JOOBLE_API_KEYS\` as a JSON object mapping country codes to that country's API key, for example \`{"us":"…","gb":"…","de":"…"}\`. Do not commit keys to the repository.
- Jooble requires a separate key for each country domain. The key for \`us\` uses \`jooble.org\`; \`gb\` uses \`uk.jooble.org\`; the other default domains are mapped in the collector. Add \`JOOBLE_DOMAIN_OVERRIDES\` as a JSON secret only if Jooble supplies a different regional domain.
- Each configured country key triggers one request per daily run, well below the currently documented free limit of 100 requests per day per country key. The collector requests up to 50 results and publishes only chemistry-relevant records.
- Jooble's API terms must permit the intended display and linking on ChemIsFree before adding a country's key. API access alone should not be treated as blanket permission to republish data.
- The collector retains the Jooble vacancy URL as the destination and stores only concise metadata; it does not republish the returned snippet.

Official references:
- REST API documentation and per-country keys/limits: https://help.jooble.org/en/support/solutions/articles/60001448238-rest-api-documentation
- API connection guide: https://help.jooble.org/en/support/solutions/articles/60000922689-how-to-connect-to-the-jooble-rest-api-after-receiving-the-key

### Secrets and activation checklist

| GitHub setting | Required | Purpose |
|---|---:|---|
| \`ADZUNA_APP_ID\` secret | Yes for Adzuna | Adzuna app ID |
| \`ADZUNA_APP_KEY\` secret | Yes for Adzuna | Adzuna app key |
| \`ADZUNA_COUNTRIES\` variable | No | Optional market override; default is the configured worldwide Adzuna market list |
| \`JOOBLE_API_KEYS\` secret | Yes for Jooble | JSON map of country codes to country-specific keys |
| \`JOOBLE_DOMAIN_OVERRIDES\` secret | No | JSON map for any provider-supplied non-default Jooble domains |

If credentials are absent, the workflow reports the adapter as \`not_configured\` and continues with the existing Lever collection. Failed country requests do not cause previously collected vacancies to be marked closed. The data status on the Careers page distinguishes configured feeds from adapters awaiting credentials.

The word “worldwide” describes the geographic target, not a guarantee of complete global coverage. Adzuna is limited to the country markets supported by its API; Jooble coverage is limited to the countries for which ChemIsFree has obtained valid regional keys. Search-engine discovery links and community submissions remain important coverage paths.
