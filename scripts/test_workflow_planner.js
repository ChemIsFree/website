#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const html = read("planner.html");
const planner = read("js/planner.js");
const css = read("css/workflows.css");
const data = require("../js/workflow-data.js");
const engine = require("../js/workflow-engine.js");
const tutorialData = require("../js/tutorial-data.js");
const tutorialPage = read("tutorials.html");
const workflowData = read("js/workflow-data.js");

const objectiveIds = data.tasks.map((task) => task.id);
assert.equal(new Set(objectiveIds).size, objectiveIds.length, "Workflow task IDs must be unique.");
assert.equal(data.tasks.length, 19, "The planner should cover the full curated workflow set.");
assert.ok(html.includes('name="objective" value="reagent-management"'),
    "Reagent management must be a selectable objective.");
assert.ok(html.includes('name="asset" value="complex"'),
    "The form must ask whether a complex/pose already exists.");
assert.ok(html.includes('name="preference" value="gui-first"') &&
    html.includes('name="preference" value="code-first"'),
    "The planner must expose interface preferences.");
assert.ok(html.includes('src="js/workflow-data.js?v=2"') &&
    html.includes('src="js/workflow-engine.js?v=1"'),
    "Workflow data and the dependency engine must load before planner.js.");
assert.ok(!html.includes("workflow-recipes.js") && !html.includes("protocols.js"),
    "The retired recipe/protocol engines should not be loaded.");
assert.ok(planner.includes('fetch("data/tools.json"') &&
    planner.includes('fetch("data/featured_tools.json"'),
    "Tool recommendations must use the generated catalogue and featured shortlist.");
assert.ok(planner.includes("Download CataList.exe") &&
    planner.includes("CataList/releases/download/v1.0.0/CataList.exe"),
    "CataList must have a direct release download link in the reagent workflow.");
assert.ok(planner.includes("assay_description") && planner.includes("standard_relation"),
    "The optional ChEMBL export must preserve assay and measurement provenance.");
assert.ok(css.includes(".workflow-step-card") && css.includes(".workflow-objective-groups") &&
    css.includes("@media"),
    "The new planner requires responsive workflow-card and objective layouts.");

const taskIds = (plan) => plan.map((task) => task.id);
const byId = (id) => data.tasks.find((task) => task.id === id);

const dockingPlan = engine.buildPlan({
    objectives: ["docking"],
    assets: ["target", "compounds"],
    approach: "structure-based"
}, data);
assert.deepEqual(taskIds(dockingPlan), ["protein-structure", "pocket-analysis", "docking"],
    "Docking should add only the missing protein and pocket prerequisites when compounds/target already exist.");
assert.equal(dockingPlan[0].requested, false);
assert.equal(dockingPlan[2].requested, true);
assert.ok(dockingPlan[1].reason.toLowerCase().includes("docking"));

const complexPlan = engine.buildPlan({
    objectives: ["interaction-analysis"],
    assets: ["complex"],
    approach: "mixed"
}, data);
assert.deepEqual(taskIds(complexPlan), ["interaction-analysis"],
    "An existing protein-ligand complex should prevent redundant docking prerequisites.");

const qsarPlan = engine.buildPlan({
    objectives: ["qsar"],
    assets: [],
    approach: "ligand-based"
}, data);
assert.deepEqual(taskIds(qsarPlan), ["target-evidence", "bioactivity-data", "qsar"],
    "QSAR should automatically add target and measured-bioactivity acquisition when missing.");

const mixedPlan = engine.buildPlan({
    objectives: ["docking", "admet", "reagent-management", "molecular-design"],
    assets: ["target", "compounds"],
    approach: "structure-based"
}, data);
assert.equal(taskIds(mixedPlan).length, new Set(taskIds(mixedPlan)).size,
    "Multiple objectives must not create duplicate workflow stages.");
assert.ok(taskIds(mixedPlan).includes("pocket-analysis"));
assert.ok(taskIds(mixedPlan).includes("admet"));
assert.ok(taskIds(mixedPlan).includes("reagent-management"));
assert.ok(taskIds(mixedPlan).includes("molecular-design"));

const featured = { domains: {
    "structure-based": { tools: ["cb-dock3", "gnina", "autodock-vina", "meeko"] },
    organization: { tools: ["catalist", "open-enventory"] }
} };
const sampleTools = [
    { id: "cb-dock3", name: "CB-Dock3", interface: ["web"], installation: ["web"] },
    { id: "gnina", name: "GNINA", interface: ["cli"], installation: ["binary", "source"] },
    { id: "autodock-vina", name: "AutoDock Vina", interface: ["cli", "python"], installation: ["conda"] },
    { id: "meeko", name: "Meeko", interface: ["cli", "python"], installation: ["pip"] },
    { id: "catalist", name: "CataList", interface: ["gui"], installation: ["binary"] },
    { id: "open-enventory", name: "Open Enventory", interface: ["web"], installation: ["web"] },
    { id: "unfeatured-extra", name: "Unfeatured", interface: ["web"] }
];

const dockingTask = byId("docking");
const guiRank = engine.rankTools(dockingTask, sampleTools, featured, "gui-first");
const codeRank = engine.rankTools(dockingTask, sampleTools, featured, "code-first");
assert.equal(guiRank[0].id, "cb-dock3", "GUI-first must rank the featured web docking tool first.");
assert.equal(codeRank[0].id, "gnina", "Code-first must rank CLI docking tools first.");
assert.ok(!guiRank.some((tool) => tool.id === "unfeatured-extra"),
    "The planner may recommend only tools present in the featured shortlist.");

const reagentTask = byId("reagent-management");
const reagentRank = engine.rankTools(reagentTask, sampleTools, featured, "code-first");
assert.equal(reagentRank[0].id, "catalist",
    "CataList must remain first for reagent management even when code-first is selected.");

assert.ok(byId("reagent-management").steps.some((step) => step.includes("CataList v1.0.0")));
assert.ok(byId("molecular-dynamics").tips.some((tip) => tip.includes("force-field")));
assert.ok(byId("qsar").tips.some((tip) => tip.includes("Random splits")));
assert.ok(byId("synthesis").tips.some((tip) => tip.includes("does not demonstrate yield")));

assert.ok(html.includes('class="workflow-tool-shelf"') &&
    html.includes('tutorial.html?id=pymol') &&
    html.includes('tutorial.html?id=datawarrior') &&
    html.includes('tutorial.html?id=catalist'),
    "The workflow builder must expose cross-cutting general-use tools with tutorial links.");
assert.ok(html.includes('href="tutorials.html"') &&
    html.includes('src="js/tutorial-data.js?v=1"'),
    "The workflow page must link to the dedicated tutorial library and load its index.");
assert.ok(!tutorialPage.includes('http-equiv="refresh"') &&
    !tutorialPage.includes("window.location.replace"),
    "Tutorials must be a real dedicated page, not a redirect to the planner.");
assert.ok(tutorialPage.includes('id="tutorial-grid"') &&
    tutorialPage.includes('id="tutorial-search"') &&
    tutorialPage.includes('id="tutorial-filters"'),
    "The tutorial library must provide search and category filters.");

const tutorialIds = tutorialData.tutorials.map((tutorial) => tutorial.id);
assert.ok(tutorialIds.length >= 35,
    "The first tutorial collection should include a substantial selection across the catalogue.");
assert.equal(new Set(tutorialIds).size, tutorialIds.length,
    "Tutorial IDs must be unique.");
for (const id of ["pymol", "datawarrior", "catalist", "rcsb-pdb", "canSAR".toLowerCase(),
    "swiss-target-prediction", "gnina", "gromacs", "reinvent4", "qsartuna", "admet-ai",
    "aizynthfinder", "openbabel", "knime", "nmrium"]) {
    assert.ok(tutorialIds.includes(id), "Missing flagship tutorial: " + id);
}
const pymolTutorial = tutorialData.tutorials.find((tutorial) => tutorial.id === "pymol");
assert.ok(pymolTutorial.codes.some((block) => /fetch 4hhb/.test(block.code)),
    "PyMOL tutorial must show how to fetch a protein from the PDB.");
assert.ok(pymolTutorial.codes.some((block) => /align \(/.test(block.code) && /cealign/.test(block.code)),
    "PyMOL tutorial must explain protein alignment.");
assert.ok(pymolTutorial.codes.some((block) => /resn ATP/.test(block.code) && /chain A/.test(block.code)),
    "PyMOL tutorial must show precise ligand selection.");
assert.ok(pymolTutorial.codes.some((block) => /distance polar_contacts/.test(block.code) && /mode=2/.test(block.code)),
    "PyMOL tutorial must show candidate polar contacts.");
assert.ok(pymolTutorial.codes.some((block) => /save binding_site_session\.pse/.test(block.code)),
    "PyMOL tutorial must show how to save a reusable session.");

const targetPrediction = tutorialData.tutorials.find((tutorial) => tutorial.id === "swiss-target-prediction");
assert.ok(targetPrediction.steps.some((step) => /RCSB PDB/.test(step.text)),
    "Target-prediction tutorial must use RCSB PDB downstream.");
assert.ok(workflowData.includes('"rcsb-pdb"') &&
    workflowData.includes("Search each shortlisted target in RCSB PDB") &&
    workflowData.includes("co-crystallised"),
    "Workflow target prediction/sourcing must explicitly include PDB structure discovery and ligand context.");
assert.ok(planner.includes('tutorial.html?id=') &&
    planner.includes('window.CHEMISFREE_TUTORIAL_DATA'),
    "Generated tool recommendations must link to relevant tool tutorials.");
assert.ok(css.includes(".workflow-tool-shelf") && css.includes("position:sticky"),
    "General-use tools must be presented in a sticky shelf above the workflow selector.");

const tutorialCss = read("css/tutorials.css");
const tutorialIndexJs = read("js/tutorials.js");
const tutorialPageRenderer = read("js/tutorial-page.js");
assert.ok(tutorialCss.includes(".tutorial-index-card") && tutorialCss.includes("@media"),
    "The tutorial index requires responsive guide-card styles.");
assert.ok(tutorialPageRenderer.includes("data-copy-code") && tutorialIndexJs.includes("applyFilters"),
    "Dedicated guide pages must support copyable examples and the library must support client-side filtering.");
assert.ok(tutorialData.coreToolIds.includes("pymol-open-source") &&
    tutorialData.coreToolIds.includes("datawarrior") &&
    tutorialData.coreToolIds.includes("catalist"),
    "PyMOL, DataWarrior and CataList must be highlighted as everyday tools.");

console.log("Workflow planner tests passed: 19 workflows, multi-objective dependency expansion, existing-input shortcuts, featured-tool ranking, CataList priority and provenance-focused guidance.");
