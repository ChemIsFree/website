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

for (const file of ["about.html", "compare.html", "playbooks.html", "careers.html", "css/careers.css", "js/careers.js", "scripts/collect_careers.py", "scripts/test_careers_collector.py", "data/careers-sources.json", "data/careers.json", "css/platform-additions.css", "js/compare.js", "docs/careers-aggregator.md"]) {
  assert.ok(fs.existsSync(path.join(root, file)), "Missing platform feature file: " + file);
}

assert.match(about, /CURATION PRINCIPLES/i, "The About page must explain curation.");
assert.match(about, /Verification is not endorsement/i, "The About page must distinguish verification from endorsement.");
assert.match(about, /tools\.yaml/i, "The About page must identify the canonical source data.");

assert.match(toolHtml, /js\/tutorial-data\.js/);
assert.match(toolHtml, /js\/tutorial-extra-data\.js/);
for (const field of ["GPU requirement", "Maintenance status", "ChemIsFree verification", "Last checked", "Installation"]) {
  assert.ok(toolJs.includes('["' + field + '"'), "Tool profiles must expose " + field + ".");
}
assert.match(toolJs, /createTutorialSection/);
assert.match(toolJs, /createRelatedToolsSection/);
assert.match(toolJs, /compare\.html\?ids=/);

assert.equal((playbooks.match(/class="playbook-card"/g) || []).length, 6,
  "The playbook library should contain six curated starting workflows.");
assert.match(playbooks, /planner\.html\?objectives=/,
  "Every playbook should lead into a configurable Workflow Builder plan.");

assert.match(compare, /compare-search/);
assert.match(compare, /compare-matrix/);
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
assert.match(careersPage, /Last collection/i);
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
assert.equal(careersSources.public_api_sources.length, 15,
  "The initial active registry should contain the fifteen employer Lever boards that were verified.");
assert.match(careersCollector, /Only Lever public postings are enabled/);
assert.match(careersCollector, /api\.lever\.co\/v0\/postings/);
assert.match(careersCollector, /pagination exceeded/);
assert.match(careersCollector, /description_for_classification/);
assert.match(careersCollector, /html\.unescape/);
assert.match(careersCollector, /descriptionPlain/);
assert.match(careersCollector, /extract_skill_terms/);
assert.deepEqual(careersData.items, [], "The initial careers data file should not contain invented vacancies.");
assert.match(careersCollector, /if not fields:/, "Unclassifiable roles from employer boards must not flood the chemistry job board.");
assert.match(careersCollector, /successes == 0/, "A complete source outage must preserve the last successful data file.");
assert.match(careersTests, /test_normalizes_lever_vacancy/);
assert.match(careersTests, /test_paginates_until_the_last_partial_page/);

console.log("Platform features valid: About/curation, tool metadata, tutorials, playbooks, comparisons, workflow export/share, and query-aware careers discovery.");
