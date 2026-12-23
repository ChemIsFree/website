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
assert.ok(html.includes('src="js/workflow-data.js?v=1"') &&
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

console.log("Workflow planner tests passed: 19 workflows, multi-objective dependency expansion, existing-input shortcuts, featured-tool ranking, CataList priority and provenance-focused guidance.");
