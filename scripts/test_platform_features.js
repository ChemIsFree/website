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

for (const file of ["about.html", "compare.html", "playbooks.html", "css/platform-additions.css", "js/compare.js", "docs/careers-aggregator.md"]) {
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

assert.match(careers, /LinkedIn: link out to user-run searches only/i);
assert.match(careers, /FindAPhD/);
assert.match(careers, /Academic Positions and jobs\.ac\.uk/);
assert.match(careers, /Greenhouse, Lever and Ashby/);
assert.match(careers, /0-3 days remaining/);
assert.match(careers, /chemistry-first taxonomy/i);

console.log("Platform features valid: About/curation, verified tool metadata, tutorial hand-offs, six playbooks, tool comparison, workflow export/save/share, and careers-source policy.");
