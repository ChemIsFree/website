#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

const about = read("about.html");
const compare = read("compare.html");
const compareJs = read("js/compare.js");
const playbooks = read("playbooks.html");
const tutorials = read("tutorials.html");
const tutorialTabs = read("js/tutorial-tabs.js");
const donate = read("donate.html");
const toolHtml = read("tool.html");
const toolJs = read("js/tool.js");
const plannerHtml = read("planner.html");
const plannerJs = read("js/planner.js");
const careers = read("docs/careers-aggregator.md");
const careersPage = read("careers.html");
const careersJs = read("js/careers.js");
const careersCss = read("css/careers.css");
const careersCollector = read("scripts/collect_careers.py");
const careersTests = read("scripts/test_careers_collector.py");
const careersSources = JSON.parse(read("data/careers-sources.json"));
const careersData = JSON.parse(read("data/careers.json"));

for (const file of ["about.html", "compare.html", "playbooks.html", "tutorials.html", "donate.html", "js/tutorial-tabs.js", "css/tutorials.css", "careers.html", "css/careers.css", "js/careers.js", "scripts/collect_careers.py", "scripts/test_careers_collector.py", "data/careers-sources.json", "data/careers.json", "css/platform-additions.css", "js/compare.js", "docs/careers-aggregator.md"]) {
  assert.ok(fs.existsSync(path.join(root, file)), "Missing platform feature file: " + file);
}

assert.match(about, /Curated, not[\s\S]*just collected/i, "The About page must explain its curation approach.");
assert.match(about, /Inclusion is not an endorsement/i, "The About page must distinguish inclusion from endorsement.");
assert.match(about, /structured, public data/i, "The About page must explain that catalogue records are maintained as public structured data.");

assert.match(toolHtml, /js\/tutorial-data\.js/);
assert.match(toolHtml, /js\/tutorial-extra-data\.js/);
for (const field of ["GPU requirement", "Maintenance status", "ChemIsFree verification", "Last checked", "Installation"]) {
  assert.ok(toolJs.includes('["' + field + '"'), "Tool profiles must expose " + field + ".");
}
assert.match(toolJs, /createTutorialSection/);
assert.match(toolJs, /createRelatedToolsSection/);
assert.match(toolJs, /compare\.html\?ids=/);

assert.equal((tutorials.match(/class="playbook-card"/g) || []).length, 6,
  "The merged Tutorials page should contain all six curated research playbooks.");
assert.match(tutorials, /id="tutorial-playbooks-panel"/);
assert.match(tutorials, /data-tutorial-tab="tutorial-playbooks-panel"/);
assert.match(tutorialTabs, /research-playbooks/);
assert.match(playbooks, /tutorials\.html#research-playbooks/,
  "The legacy Playbooks route should redirect to the new Tutorials segment.");
assert.equal((tutorials.match(/planner\.html\?objectives=/g) || []).length, 6,
  "Every playbook should lead into a configurable Workflow Builder plan.");

assert.match(compare, /compare-search/);
assert.match(compare, /compare-matrix/);
assert.match(compare, /id="compare-featured-only"[^>]*checked/,
  "Featured only must be enabled by default on the Compare page.");
assert.match(compare, /id="compare-category-browser"/);
assert.match(compareJs, /data\/featured_tools\.json/);
assert.match(compareJs, /featuredIds\.add/);
assert.match(compareJs, /featuredByCategory/);
assert.match(compareJs, /FEATURED_DOMAIN_MAP/);
assert.match(compareJs, /isResourceInCategory/,
  "Featured comparison should retain supporting resources in their assigned categories.");
assert.match(compareJs, /compare-category-tools/);
assert.match(compareJs, /target-identification[\s\S]*protein-structures[\s\S]*visualization[\s\S]*binding-pockets/,
  "Compare must preserve the catalogue category order.");
assert.match(compareJs, /slice\(0, 4\)/, "Tool comparison must be capped at four tools.");
assert.match(compareJs, /Not specified/,
  "The comparison must distinguish missing catalogue metadata from unsupported capability.");
assert.match(compareJs, /tool\.verification/);
assert.match(compareJs, /tool\.gpu/);

for (const feature of [
  "workflow-download-markdown", "workflow-download-json", "workflow-save-device",
  "workflow-load-device", "workflow-copy-share"
]) {
  assert.ok(plannerJs.includes(feature), "Missing workflow control renderer: " + feature);
}
assert.match(plannerJs, /chemisfree\.savedWorkflow\.v1/);
assert.match(plannerJs, /buildWorkflowShareUrl/);
assert.match(plannerJs, /restoreSharedWorkflow/);
assert.match(plannerJs, /qualityChecks/);
assert.match(plannerJs, /recommendedTools/);

assert.match(careers, /LinkedIn Jobs \| Native query-specific search link only/i);
assert.match(careers, /FindAPhD/);
assert.match(careers, /Academic Positions/);
assert.match(careers, /jobs\.ac\.uk/);
assert.match(careers, /Ashby is not used for automatic third-party collection/i);
assert.match(careers, /Greenhouse is also link-only/i);
assert.match(careers, /Lever Postings API/i);
assert.match(careers, /0.3 days remaining/);
assert.match(careers, /chemistry-first taxonomy/i);
assert.match(careers, /LinkedIn Jobs search URL/i);
assert.match(careers, /Google domain-restricted searches/i);
assert.match(careers, /don't support tools that aggregate postings/i);
assert.match(careers, /may be scraped by third parties/i);

assert.match(careersPage, /careers-search-form/);
assert.match(careersPage, /careers-external-searches/);
assert.match(careersPage, /careers-results/);
assert.match(careersJs, /Last collection/i);
assert.match(careersJs, /linkedin\.com\/jobs\/search/);
assert.match(careersJs, /google\.com\/search\?q=/);
assert.match(careersJs, /chemistryjobs\.acs\.org/);
assert.match(careersJs, /eurosciencejobs\.com\/job_search/);
assert.match(careersJs, /CONTINENT_COUNTRIES/);
assert.match(careersJs, /locationMatches/);
assert.match(careersJs, /keywordMatches/);
assert.match(careersJs, /safeHttpUrl/);
assert.match(careersJs, /source_checked_at/);
assert.match(careersCss, /careers-external-grid/);

for (const source of ["EURAXESS", "EFMC Job Portal", "FindAPhD", "Nature Careers", "Science Careers", "jobs.ac.uk", "Academic Positions", "EuroPharmaJobs", "ACS Chemistry Jobs", "EuroScienceJobs", "Chemistry World Jobs", "PhDScanner", "PostdocScanner", "Organic Chemistry Portal", "LinkedIn Jobs", "Ashby-hosted employer boards", "Greenhouse-hosted employer boards", "Lever-hosted employer boards"]) {
  assert.ok(careersJs.includes(source), "Missing external search source: " + source);
}

assert.ok(careersSources.public_api_sources.length >= 5,
  "The initial employer registry should contain multiple verified public job-board feeds.");
assert.ok(careersSources.public_api_sources.every(source => source.adapter === "lever" && source.evidence_url),
  "The active collector must use Lever's explicitly third-party-accessible published postings API.");
assert.equal(careersSources.public_api_sources.length, 18,
  "The curated active registry should contain the eighteen verified employer Lever boards.");
assert.ok(careersSources.partner_feed_sources.some(source => source.adapter === "teamtailor_xml"),
  "The Teamtailor partner XML adapter should be registered.");
assert.ok(Array.isArray(careersSources.employer_authorised_feeds),
  "Personio employer-authorised feed registry should be available.");
assert.match(careersCollector, /The Lever URL builder only supports the Lever public postings API/);
assert.match(careersCollector, /parse_teamtailor_feed/);
assert.match(careersCollector, /parse_personio_feed/);
assert.match(careersCollector, /\/v0\/postings\//);
assert.match(careersCollector, /pagination exceeded/);
assert.match(careersCollector, /description_for_classification/);
assert.match(careersCollector, /html\.unescape/);
assert.match(careersCollector, /descriptionPlain/);
assert.match(careersCollector, /extract_skill_terms/);
assert.ok(Array.isArray(careersData.items), "Collected Careers data must expose a vacancy array.");
assert.ok(careersData.items.every(item =>
  item.canonical_url && /^https?:\/\//i.test(item.canonical_url) && item.source_id && item.source_name
), "Published vacancies must retain their canonical employer URL and source provenance.");
assert.match(careersCollector, /if not fields:/, "Unclassifiable roles from employer boards must not flood the chemistry job board.");
assert.match(careersCollector, /successes == 0/, "A complete source outage must preserve the last successful data file.");
assert.match(careersTests, /test_normalizes_lever_vacancy/);
assert.match(careersTests, /test_paginates_until_the_last_partial_page/);


const expectedNavigation = [
  ["tools.html", "Explore"],
  ["planner.html", "Workflow Builder"],
  ["tutorials.html", "Tutorials"],
  ["careers.html", "Careers"],
  ["compare.html", "Compare"],
  ["index.html#categories", "Categories"],
  ["about.html", "About"],
  ["contribute.html", "Contribute"],
  ["donate.html", "Donate"]
];
const navigationPages = [
  "index.html", "tools.html", "tool.html", "planner.html", "tutorials.html",
  "tutorial.html", "careers.html", "compare.html",
  "about.html", "contribute.html", "donate.html"
];
for (const page of navigationPages) {
  const pageHtml = read(page);
  const navMatch = pageHtml.match(/<nav\b[^>]*>[\s\S]*?<\/nav>/i);
  assert.ok(navMatch, page + " must contain the shared primary navigation.");
  const links = [...navMatch[0].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map(match => {
    const href = (match[1].match(/\bhref=["']([^"']+)["']/i) || [])[1];
    const label = match[2].replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
    return [href, label];
  });
  assert.deepEqual(links, expectedNavigation, page + " must have the same menu items, order and destinations.");
  assert.match(navMatch[0], /class=["']nav-donate["']/i, page + " must display the Donate button.");
}
assert.match(read("css/style.css"), /\.main-nav a\[aria-current="page"\]/);
assert.match(read("css/style.css"), /flex-wrap:\s*wrap/);
assert.match(read("css/style.css"), /\.hero-actions \.button-secondary[\s\S]*?color:\s*var\(--lime\)/,
  "The homepage Suggest a resource button should use the Donate yellow accent.");
assert.match(read("css/style.css"), /\.hero-actions \.button-secondary:hover[\s\S]*?background:\s*var\(--lime\)[\s\S]*?color:\s*var\(--ink\)/,
  "The homepage Suggest a resource hover state should match Donate.");
if (/https:\/\/ko-fi\.com\/chemisfree/i.test(donate)) {
  assert.match(donate, /Support ChemIsFree on Ko-fi/i, "An enabled Donate page must link to the project's official Ko-fi destination.");
} else {
  assert.match(donate, /Donations are<br>not enabled yet/i,
    "Until the Ko-fi change is merged, the Donate page must retain its explicit disabled notice.");
}
assert.match(donate, /contribute\.html/);
assert.match(donate, /github\.com\/ChemIsFree\/tools/);
assert.match(read("index.html"), /href="donate\.html" class="nav-donate"/);

console.log("Platform features valid: About/curation, tool metadata, unified Tutorials/Playbooks, category-based comparison, workflow export/share, careers discovery, support page and consistent navigation.");
