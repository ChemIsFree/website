"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const context = { console };
context.window = context;
context.globalThis = context;

const files = [
  "js/tutorial-data.js",
  "js/tutorial-extra-data.js",
  "js/tutorial-practical.js",
  "js/tutorial-extra-practical.js",
  "js/tutorial-taxonomy.js"
];

for (const file of files) {
  const fullPath = path.join(root, file);
  assert.ok(fs.existsSync(fullPath), "Missing tutorial library asset: " + file);
  vm.runInNewContext(fs.readFileSync(fullPath, "utf8"), context, { filename: file });
}

const data = context.CHEMISFREE_TUTORIAL_DATA;
const practical = context.CHEMISFREE_TUTORIAL_PRACTICAL;
const taxonomy = context.CHEMISFREE_TUTORIAL_TAXONOMY;

assert.ok(data && Array.isArray(data.tutorials), "Tutorial data did not initialise");
assert.ok(practical && typeof practical === "object", "Practical steps did not initialise");
assert.ok(Array.isArray(taxonomy), "Tutorial taxonomy did not initialise");

const ids = data.tutorials.map((tutorial) => tutorial.id);
assert.equal(new Set(ids).size, ids.length, "Tutorial IDs must be unique");
assert.equal(taxonomy.length, 71, "Every curated category/subcategory must have one index entry");
assert.equal(new Set(taxonomy.map((entry) => entry.category)).size, 14, "Expected 14 curated categories");

const byId = new Map(data.tutorials.map((tutorial) => [tutorial.id, tutorial]));
const missingTargets = taxonomy.filter((entry) => !byId.has(entry.tutorialId));
assert.equal(missingTargets.length, 0, "Every taxonomy entry must point to a tutorial");

const duplicateSubcategories = taxonomy.filter((entry, index) =>
  taxonomy.findIndex((other) =>
    other.category === entry.category && other.subcategory === entry.subcategory
  ) !== index
);
assert.equal(duplicateSubcategories.length, 0, "Category/subcategory pairs must be unique");

const invalidTutorials = [];
for (const tutorial of data.tutorials) {
  const steps = tutorial.steps || [];
  const practicalSteps = practical[tutorial.id];
  if (!tutorial.title || !tutorial.summary || !Array.isArray(tutorial.prerequisites) ||
      !steps.length || !Array.isArray(practicalSteps) || practicalSteps.length !== steps.length) {
    invalidTutorials.push(tutorial.id);
    continue;
  }
  for (let i = 0; i < steps.length; i += 1) {
    const item = practicalSteps[i];
    if (!item || !Array.isArray(item.actions) || !item.actions.length ||
        typeof item.expected !== "string" || !item.expected.trim()) {
      invalidTutorials.push(tutorial.id + " / step " + (i + 1));
      break;
    }
  }
}
assert.equal(invalidTutorials.length, 0, "Every tutorial step needs actions and an expected checkpoint");

const badCategories = taxonomy.filter((entry) => !data.categories.includes(entry.category));
assert.equal(badCategories.length, 0, "Taxonomy categories must exist in the tutorial category filter");

const missingCoreGuides = (data.coreToolIds || []).filter((toolId) =>
  !data.tutorials.some((tutorial) => tutorial.toolId === toolId)
);
assert.equal(missingCoreGuides.length, 0, "Every general-use tool must have a tutorial");

const uniqueCuratedGuides = new Set(taxonomy.map((entry) => entry.tutorialId));
const additionalGuides = data.tutorials.filter((tutorial) => !uniqueCuratedGuides.has(tutorial.id));
assert.ok(additionalGuides.length > 0, "Cross-workflow additional guides should remain discoverable");

console.log(
  "Tutorial library valid:",
  data.tutorials.length,
  "tutorial pages;",
  taxonomy.length,
  "subcategory pathways;",
  uniqueCuratedGuides.size,
  "unique curated tool guides;",
  additionalGuides.length,
  "additional guides."
);
