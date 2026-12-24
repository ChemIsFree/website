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

// Compare the index with the source shortlist, not just its expected row count.
const curationPath = path.resolve(root, "../catalogue/data/category_curation.yaml");
assert.ok(fs.existsSync(curationPath), "The source tools repository must be checked out beside the website.");
const curationLines = fs.readFileSync(curationPath, "utf8").split(/\r?\n/);
const curatedLeaders = [];
let sourceCategory = null;
let readingSubcategories = false;
let sourceSubcategory = null;
for (const line of curationLines) {
  let match = line.match(/^  ([a-z0-9-]+):\s*$/);
  if (match) {
    sourceCategory = match[1];
    readingSubcategories = false;
    sourceSubcategory = null;
    continue;
  }
  if (/^    subcategories:\s*$/.test(line)) {
    readingSubcategories = true;
    sourceSubcategory = null;
    continue;
  }
  if (!readingSubcategories) continue;
  match = line.match(/^      ([a-z0-9-]+):\s*$/);
  if (match) {
    sourceSubcategory = match[1];
    curatedLeaders.push({
      key: sourceCategory + "/" + sourceSubcategory,
      category: sourceCategory,
      subcategory: sourceSubcategory,
      tool: null
    });
    continue;
  }
  match = line.match(/^        - ["']?(.+?)["']?\s*$/);
  if (match && sourceSubcategory && !curatedLeaders[curatedLeaders.length - 1].tool) {
    curatedLeaders[curatedLeaders.length - 1].tool = match[1];
  }
}
assert.equal(curatedLeaders.length, 71, "The current curation should define 71 subcategory leaders.");
assert.ok(curatedLeaders.every((entry) => entry.tool), "Every curated subcategory must define a first-ranked tool.");

const expectedTutorialByTool = {
  "AlphaFold Server": "alphafold-server",
  "P2Rank / PrankWeb": "p2rank",
  "AutoDock Vina": "autodock-vina",
  "Fragmenstein": "fragmenstein",
  "PLIP": "plip",
  "GROMACS": "gromacs",
  "CHARMM-GUI": "charmm-gui",
  "VMD — Visual Molecular Dynamics": "vmd",
  "PLUMED": "plumed",
  "REINVENT4": "reinvent4",
  "CReM-pharm": "crem-pharm",
  "SyntheMol": "synthemol",
  "Ketcher": "ketcher",
  "Dimorphite-DL": "dimorphite",
  "CataList": "catalist",
  "QSARtuna": "qsartuna",
  "Pharmit": "pharmit",
  "DataWarrior": "datawarrior",
  "ADMET-AI": "admet-ai",
  "ProTox 3.0": "protox",
  "BioTransformer": "biotransformer",
  "Open Systems Pharmacology (PK-Sim/MoBi)": "pk-sim",
  "AiZynthFinder": "aizynthfinder",
  "RetroBioCat": "retrobiocat",
  "OPSIN": "opsin",
  "Orthonym": "orthonym",
  "iupac-name": "iupac-name",
  "Open Babel": "openbabel",
  "canSAR": "cansar",
  "ChEMBL multitask target prediction": "chembl-multitask",
  "DrugBank": "drugbank",
  "GPCRdb": "gpcrdb",
  "Avogadro": "avogadro",
  "LeView": "leview",
  "ChemEx": "chemex",
  "3Dmol.js": "3dmoljs",
  "Makeshift": "makeshift",
  "ATLAS": "esm-atlas",
  "MDAnalysis": "mdanalysis",
  "PDBsum": "pdbsum",
  "Foldseek": "foldseek",
  "AbAdapt": "abadapt",
  "AHoJ: Apo Holo Protein Search": "ahoj",
  "FLAPP": "flapp",
  "3D-Beacons": "3d-beacons",
  "AlphaFold Protein Structure Database": "alphafold-db",
  "CavitySpace": "cavityspace",
  "AE-PocketMiner": "ae-pocketminer",
  "APOP": "apop",
  "BionoiNet": "bionoinet",
  "CASTp": "castp",
  "CryptoBench": "cryptobench",
  "Chemotion ELN": "chemotion",
  "KNIME Analytics Platform": "knime",
  "Zenodo": "zenodo",
  "RDKit": "rdkit",
  "DeepChem": "deepchem",
  "PubChem": "pubchem",
  "ChEMBL": "chembl",
  "RCSB Protein Data Bank (PDB)": "rcsb-pdb",
  "MoleculeNet": "moleculenet",
  "PDBbind": "pdbbind",
  "GuacaMol": "guacamol"
};

const taxonomyBySource = new Map(taxonomy.map((entry) => [
  entry.sourceCategory + "/" + entry.sourceSubcategory,
  entry
]));
assert.equal(taxonomyBySource.size, 71, "Every taxonomy item must retain its exact source curation key.");
for (const curated of curatedLeaders) {
  const entry = taxonomyBySource.get(curated.key);
  assert.ok(entry, "Missing source category/subcategory mapping: " + curated.key);
  assert.equal(entry.sourceToolName, curated.tool, "Wrong first-ranked tool for " + curated.key);
  assert.equal(entry.tutorialId, expectedTutorialByTool[curated.tool],
    "Wrong canonical tutorial for the first-ranked tool " + curated.tool);
}
assert.equal(new Set(Object.keys(expectedTutorialByTool)).size, 63,
  "The curation should have 63 unique first-ranked tools.");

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
