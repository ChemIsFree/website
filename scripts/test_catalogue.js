#!/usr/bin/env node
"use strict";

// Catalogue data and interface contract checks. Run after scripts/build_catalogue.py.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = process.cwd();
const read = name => fs.readFileSync(path.join(root, name), "utf8");
const html = read("tools.html");
const homepage = read("index.html");
const script = read("js/catalogue.js");
const builder = read("scripts/build_catalogue.py");
const css = read("css/style.css");
const tools = JSON.parse(read("data/tools.json"));
const featuredCatalogue = JSON.parse(read("data/featured_tools.json"));

const catalogueDescriptionCss = (css.match(/\.catalogue-card-description\s*\{([^}]*)\}/) || [])[1] || "";
assert.ok(!/line-clamp|overflow\s*:\s*hidden/.test(catalogueDescriptionCss),
    "Catalogue cards must display complete descriptions without line clamping.");
const applicationDescriptionCss = (css.match(/\.application-card \.tool-description\s*\{([^}]*)\}/) || [])[1] || "";
assert.ok(!/line-clamp|overflow\s*:\s*hidden/.test(applicationDescriptionCss),
    "Application cards must display complete descriptions without line clamping.");

const categoryIds = [
    "target-identification",
    "protein-structures",
    "visualization",
    "binding-pockets",
    "structure-based",
    "molecular-dynamics",
    "cheminformatics",
    "de-novo-design",
    "ligand-based-qsar",
    "admet-prediction",
    "retrosynthesis",
    "nomenclature-format-conversion",
    "libraries-datasets",
    "organization"
];
const categoryLabels = [
    "Target Identification",
    "Protein Structures",
    "Visualization and Drawing",
    "Binding Pockets",
    "Structure-Based",
    "Molecular Dynamics",
    "Cheminformatics",
    "De Novo Design",
    "Ligand-Based and QSAR",
    "ADMET Prediction",
    "Retrosynthesis",
    "Nomenclature and Format Conversion",
    "Libraries and Datasets",
    "Organization"
];

assert.ok(tools.length > 0, "The generated catalogue should contain tools.");
assert.equal(new Set(tools.map(tool => tool.id)).size, tools.length, "Catalogue entries should have unique IDs.");
assert.ok(tools.length > 100, "The full imported registry should be available, not only the hand-curated list.");
tools.forEach(tool => {
    assert.ok(Array.isArray(tool.domain) && tool.domain.length > 0, "Every record needs at least one category: " + tool.id);
    tool.domain.forEach(domain => {
        assert.ok(categoryIds.includes(domain), "Unmapped or legacy category '" + domain + "' remains on " + tool.id);
    });
});
assert.ok(tools.some(tool => tool.catalogue === "app"), "The catalogue needs primary tools.");
assert.ok(tools.some(tool => tool.catalogue === "resource"), "The catalogue needs supporting resources.");

const requiredNewRecords = [
    ["pdv", "visualization", "app"],
    ["flexaid", "structure-based", "app"],
    ["br-sascore", "retrosynthesis", "resource"],
    ["bigbind", "libraries-datasets", "resource"],
    ["lbs-comparison", "binding-pockets", "resource"],
    ["dubs", "libraries-datasets", "app"],
    ["uspto-reaction-dataset", "retrosynthesis", "resource"],
    ["rxn-sandbox", "retrosynthesis", "app"],
    ["retrobiocat", "retrosynthesis", "app"],
    ["linchemin", "retrosynthesis", "resource"],
    ["rxn-sandbox", "retrosynthesis", "app"],
    ["retrobiocat", "retrosynthesis", "app"],
    ["linchemin", "retrosynthesis", "resource"],
    ["tdc-admet-benchmark-group", "libraries-datasets", "resource"]
];
for (const [id, category, expectedType] of requiredNewRecords) {
    const record = tools.find(tool => tool.id === id);
    assert.ok(record, "Missing newly added catalogue record: " + id);
    assert.equal(record.catalogue, expectedType, id + " is in the wrong Tools/Resources section.");
    assert.ok((record.domain || []).includes(category), id + " is missing category " + category + ".");
}

const expectedVisualizationFeatured = [
    "catalist",
    "datawarrior",
    "assayer-chimera",
    "pdv",
    "pymol-open-source",
    "ketcher",
    "octet-draw",
    "molview",
    "lone-pair",
    "moldraw",
    "reactio-draw",
    "molcanvas",
    "penzene",
    "chemdraft",
    "chemweave",
    "reshiki",
    "kendraw",
    "elk-draw",
    "nmrcanvas-ashiflabs",
    "nmrium",
    "chemex",
    "multinmrfit"
];
assert.deepEqual(featuredCatalogue.domains.visualization.tools, expectedVisualizationFeatured,
    "Visualization and Drawing Featured selection must retain existing picks and include the new chemistry/NMR applications.");
assert.ok(!script.includes("VISUALIZATION_TOOL_IDS"),
    "The full Visualization and Drawing category must not be restricted by a browser allow-list.");
assert.ok(script.includes("isResourceInCurrentView(tool)") &&
    script.includes("return tools.filter(tool =>") &&
    script.includes("featuredIds.has(String(tool && tool.id || \"\"))"),
    "Featured selection must filter applications only; resources remain present in both views.");
const truncatedDescriptions = tools.filter(tool =>
    /(?:…|\.{3})\s*$/.test(String(tool.description || "").trim())
);
assert.equal(truncatedDescriptions.length, 0,
    "No catalogue description may end with a truncation marker: " +
    truncatedDescriptions.map(tool => tool.id + " (" + tool.name + ")").join(", "));
for (const id of ["foldseek", "molve"]) {
    const record = tools.find(tool => tool.id === id);
    if (record) assert.ok(record.domain.includes("visualization"),
        id + " should remain available in All listed tools, not be deleted from the category.");
}

const vega = tools.find(tool => tool.id === "vega");
assert.equal(vega.license, "GPL-3.0", "VEGA QSAR should reflect the declared GPL-3.0 software licence.");
assert.ok((vega.access || []).includes("open-source"));
const hmdb = tools.find(tool => tool.id === "hmdb");
assert.match(hmdb.license || "", /CC BY-NC 4\.0/i, "HMDB's non-commercial data terms should be explicit.");
assert.ok(!(hmdb.access || []).includes("open-source"), "HMDB data must not be labelled open-source.");

for (const id of expectedVisualizationFeatured) {
    const record = tools.find(tool => tool.id === id);
    assert.ok(record, "Missing agreed Visualization and Drawing featured tool: " + id);
    assert.ok((record.domain || []).includes("visualization"),
        id + " must be assigned to Visualization and Drawing.");
}

const alphafoldDb = tools.find(tool => tool.id === "alphafold-protein-structure-database");
assert.deepEqual(alphafoldDb.domain, ["protein-structures", "libraries-datasets"],
    "AlphaFold DB should be a protein-structure database, not a pocket-prediction tool.");
assert.ok(!alphafoldDb.domain.includes("structure-based"),
    "AlphaFold DB must not be cross-listed as a Structure-Based application or resource.");
const inchi = tools.find(tool => tool.id === "inchi-software");
assert.match(inchi.license || "", /IUPAC\/InChI Trust InChI Licence 1\.0/i);

const pdv = tools.find(tool => tool.id === "pdv");
assert.ok(!(pdv.access || []).includes("open-source") && pdv.source_available !== true,
    "PDV's PolyForm Noncommercial licence must not be labelled open-source.");
const shafts = tools.find(tool => tool.id === "shafts");
assert.ok(!(shafts.access || []).includes("open-source") && shafts.source_available !== true,
    "SHAFTS has a custom EULA rather than an open-source licence.");
const open3dqsar = tools.find(tool => tool.id === "open3dqsar");
assert.equal(open3dqsar.license, "GPL-3.0");
const flexaid = tools.find(tool => tool.id === "flexaid");
assert.equal(flexaid.license, "Apache-2.0");


function normalizedName(value) {
    return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
}
function matchesAlias(tool, aliases) {
    const values = [normalizedName(tool.name), normalizedName(tool.id)];
    return aliases.some(alias => {
        const expected = normalizedName(alias);
        return values.some(value => value === expected ||
            (expected.length >= 5 && value.includes(expected)) ||
            (value.startsWith("assayer") && value.endsWith(expected)));
    });
}

const requiredTargetEntries = [
    ["canSAR", ["cansar"]],
    ["ChEMBL multitask model", ["chemblmultitask"]],
    ["CTD", ["ctd", "comparativetoxicogenomicsdatabase"]],
    ["DAPredict", ["dapredict"]],
    ["DataWarrior", ["datawarrior"]],
    ["DeepCDR", ["deepcdr"]],
    ["DGIdb", ["dgidb"]],
    ["DynaMut2", ["dynamut2"]],
    ["GeneMANIA", ["genemania"]],
    ["GPCRdb", ["gpcrdb"]],
    ["KLIFS", ["klifs"]],
    ["LigTMap", ["ligtmap"]],
    ["OmniPath", ["omnipath"]],
    ["PatentChem", ["patentchem"]],
    ["PDBe-KB", ["pdbekb"]],
    ["PLATO", ["plato"]],
    ["PPB2", ["ppb2"]],
    ["Reactome", ["reactome"]],
    ["SEA", ["similarityensembleapproach", "sea"]],
    ["SSM-DTA", ["ssmdta"]],
    ["SwissTargetPrediction", ["swisstargetprediction"]],
    ["TargetNet", ["targetnet"]],
    ["TransformerCPI", ["transformercpi"]],
    ["ZINClick", ["zinclick"]],
    ["PharmMapper", ["pharmmapper"]],
    ["SuperPred", ["superpred"]],
    ["MolTarPred", ["moltarpred"]],
    ["FastTargetPred", ["fasttargetpred"]],
    ["Therapeutic Target Database", ["therapeutictargetdatabase"]],
    ["UniProt annotation", ["uniprot"]],
    ["DrugBank", ["drugbank"]],
    ["GtoPdb", ["gtopdb", "guidetopharmacology"]]
];
for (const [label, aliases] of requiredTargetEntries) {
    const record = tools.find(tool => matchesAlias(tool, aliases));
    assert.ok(record, "Required Target Identification entry is missing from the merged catalogue: " + label);
    assert.ok((record.domain || []).includes("target-identification"),
        label + " must be assigned to Target Identification. Actual record: " +
        JSON.stringify({ id: record.id, name: record.name, domain: record.domain, catalogue: record.catalogue }));
}

const requiredTargetDatabases = [
    ["Open Targets Platform", ["opentargetsplatform"]],
    ["GPCRdb", ["gpcrdb"]],
    ["ZINClick", ["zinclick"]],
    ["Therapeutic Target Database", ["therapeutictargetdatabase"]],
    ["UniProt", ["uniprot"]],
    ["DrugBank", ["drugbank"]],
    ["GtoPdb", ["gtopdb", "guidetopharmacology"]]
];
for (const [label, aliases] of requiredTargetDatabases) {
    const record = tools.find(tool => matchesAlias(tool, aliases));
    assert.ok(record, label + " must exist as a target-related database.");
    assert.equal(record.catalogue, "resource", label + " should be shown in Libraries & Datasets.");
    assert.equal(record.resource_type, "database", label + " must have database resource metadata.");
}

const opera = tools.find(tool => normalizedName(tool.name) === "opera" || normalizedName(tool.id) === "opera");
if (opera) {
    assert.ok(opera.domain.includes("admet-prediction"), "OPERA belongs in ADMET Prediction.");
    assert.ok(!opera.domain.includes("ligand-based-qsar"), "OPERA is an endpoint-focused ADMET predictor, not part of the curated Ligand-Based and QSAR shortlist.");
    assert.ok(!opera.domain.includes("target-identification"), "OPERA must not remain in Target Identification.");
}
const breeze = tools.find(tool => matchesAlias(tool, ["breeze"]));
if (breeze) assert.ok(breeze.domain.includes("visualization"), "BREEZE should remain available in All listed tools for Visualization and Drawing.");
const fastTargetPred = tools.find(tool => matchesAlias(tool, ["fasttargetpred"]));
if (fastTargetPred) assert.equal(fastTargetPred.catalogue, "app", "FastTargetPred must be presented as a tool.");
for (const [label, aliases] of [
    ["PharmMapper", ["pharmmapper"]],
    ["SuperPred", ["superpred"]],
    ["MolTarPred", ["moltarpred"]]
]) {
    const entry = tools.find(tool => matchesAlias(tool, aliases));
    assert.ok(entry, label + " must have a catalogue record.");
    assert.equal(entry.catalogue, "app", label + " must be classified as a tool.");
    assert.ok(/^https?:\/\//i.test(String(entry.website || "")),
        label + " should have a website link.");
}
const oddt = tools.find(tool => matchesAlias(tool, ["oddt", "opendrugdiscoverytoolkit"]));
if (oddt) assert.equal(oddt.catalogue, "app", "ODDT must be presented as a tool, not a library card.");


assert.ok(
    script.includes("const categoryTools = state.domain") &&
    script.includes('getToolCategories(tool).includes(state.domain)') &&
    script.includes('getFeaturedIds(state.domain || "")') &&
    script.includes('categoryTools.filter(tool => getFeaturedIds(state.domain || "").has'),
    "Featured and all-listed count badges should reflect the selected category, while ignoring search/access filters."
);
categoryIds.forEach((id, index) => {
    assert.ok(script.includes('id: "' + id + '"'), "Missing category ID in the catalogue UI: " + id);
    assert.ok(script.includes('label: "' + categoryLabels[index] + '"'), "Missing category label in the catalogue UI: " + categoryLabels[index]);
});
assert.equal((homepage.match(/class="category-card(?: category-card-large)?"/g) || []).length, 14,
    "The homepage should link to each of the 14 categories.");
categoryIds.forEach(id => {
    assert.ok(homepage.includes('tools.html?domain=' + id), "Homepage category link is missing: " + id);
});
assert.ok(html.includes('id="category-filters"'), "Computational category chips are required.");
assert.ok(html.includes('id="all-count"'), "The all-entry count is required.");
assert.ok(html.includes('data-view="featured"') && html.includes('data-view="all"'),
    "The catalogue should offer Featured selection and All listed tools views.");
assert.ok(html.includes('id="featured-count"'),
    "The featured-entry count is required.");
assert.ok(script.includes('data/featured_tools.json') && script.includes("getFeaturedIds") && script.includes('view: "featured"'),
    "The catalogue should load the editorial shortlist and default to Featured selection.");
assert.ok(script.includes('categoryTools.filter(tool => getFeaturedIds(state.domain || "").has'),
    "Featured counts should use only the shortlist for the selected category.");
assert.ok(html.includes('id="catalogue-grid"'), "Cards should render in the category-aware results area.");
assert.ok(!html.includes('id="domain-filter"') && !html.includes('id="task-filter"'),
    "The old stacked select filters should remain removed.");
assert.ok(html.includes('js/catalogue.js?v=25'), "The page should load the updated category-aware catalogue renderer.");
assert.ok(script.includes('renderCardSection("Tools"') &&
    script.includes('renderCardSection(resourceSectionTitle') &&
    script.includes('state.domain === "libraries-datasets"') &&
    script.includes('state.domain === "organization"'),
    "Tools must be displayed before the category-appropriate supporting resource section.");
assert.ok(script.includes("getToolCategories") && script.includes("TASK_CATEGORY_MAP"),
    "The front-end should support category membership during migration from older links/data.");
assert.ok(script.includes("hasRecognizedRawDomain") &&
    script.includes("assigned.length === 0 && hasRecognizedRawDomain"),
    "Records hidden by a curated category whitelist must not be reclassified from incidental task tags.");
assert.ok(builder.includes("normalize_tool_domains") && builder.includes("CATEGORY_PATTERNS"),
    "Imported registry entries should be normalized into the functional categories.");
assert.ok(script.includes('data-access') && script.includes("isOpenSource") && script.includes("isFreeWeb"),
    "Access/licence filters should remain available.");
assert.ok(script.includes("getCardOutboundUrl") && script.includes("catalogue-card-status-link"),
    "Open source and Free web badges should link directly to the official site or repository.");
assert.ok(script.includes("isResourceInCurrentView") && script.includes("isGtoPdb"),
    "GtoPdb should be visible with tools in Target Identification and as a resource in Libraries & Datasets.");
const detailScript = read("js/tool.js");
assert.ok(detailScript.includes("tool-detail-link-citation-row"), "Tool details need the horizontal links/citation row.");
assert.ok(detailScript.includes("tool-info-availability-grid"), "Tool details need consolidated information/availability.");
assert.ok(!detailScript.includes("What it helps you do") && !detailScript.includes("<h2>About</h2>"),
    "Duplicate task and About sections should be removed from tool details.");
assert.ok(detailScript.includes("tool-detail-full-description"), "The complete description should be rendered in the detail hero.");

assert.ok(css.includes(".catalogue-card-section") && css.includes(".catalogue-card-grid"),
    "Both tool and resource sections need compact responsive card styling.");


const structureBasedApps = tools.filter(tool =>
    tool.catalogue === "app" && (tool.domain || []).includes("structure-based")
);
assert.equal(structureBasedApps.length, 51,
    "Structure-Based should contain exactly the 51 applications, including PoseBusters and PoseCheck as software.");
const structureSubcategoryIds = new Set(
    structureBasedApps.map(tool => tool.structure_subcategory).filter(Boolean)
);
assert.equal(structureSubcategoryIds.size, 5,
    "The Structure-Based applications should map to all five workflow subcategories.");
assert.ok(structureBasedApps.every(tool => tool.structure_subcategory),
    "Every selected Structure-Based application must have exactly one workflow subcategory.");
assert.equal(
    Array.from(structureSubcategoryIds).reduce((total, subcategory) =>
        total + structureBasedApps.filter(tool => tool.structure_subcategory === subcategory).length, 0),
    structureBasedApps.length,
    "Every Structure-Based application must be accounted for by exactly one subcategory."
);
assert.ok(html.includes('id="structure-subcategory-section"') &&
    html.includes('id="structure-subcategory-filters"'),
    "The Structure-Based subcategory chip group must be present in the catalogue page.");
assert.ok(script.includes("STRUCTURE_SUBCATEGORIES") &&
    script.includes("populateStructureSubcategoryFilters") &&
    script.includes('params.set("subcategory", state.subcategory)') &&
    script.includes('params.get("subcategory")'),
    "Structure-Based subcategory filters must be interactive and shareable through URL state.");
const structureDatabases = tools.filter(tool =>
    tool.catalogue === "resource" &&
    tool.resource_type === "database" &&
    (tool.domain || []).includes("structure-based")
);
assert.ok(structureDatabases.length >= 15,
    "Structure-Based structural databases should be classified as resources, not applications.");
const poseBusters = tools.find(tool => tool.id === "assayer-posebusters");
const poseCheck = tools.find(tool => tool.id === "assayer-posecheck");
assert.equal(poseBusters.catalogue, "app", "PoseBusters is software, not a dataset.");
assert.equal(poseCheck.catalogue, "app", "PoseCheck is software, not a dataset.");


const molecularDynamicsApps = tools.filter(tool =>
    tool.catalogue === "app" && (tool.domain || []).includes("molecular-dynamics")
);
assert.equal(molecularDynamicsApps.length, 22,
    "Molecular Dynamics should contain exactly 22 curated applications.");
const molecularDynamicsSubcategoryCounts = {
    "simulation-engines-workflow-automation": 7,
    "system-preparation-ligand-parameterisation": 7,
    "trajectory-analysis-visualization": 4,
    "enhanced-sampling-free-energy": 4
};
for (const [subcategory, expectedCount] of Object.entries(molecularDynamicsSubcategoryCounts)) {
    const count = molecularDynamicsApps.filter(tool => tool.molecular_dynamics_subcategory === subcategory).length;
    assert.equal(count, expectedCount,
        "Incorrect Molecular Dynamics subcategory count for " + subcategory + ".");
}
assert.ok(molecularDynamicsApps.every(tool => tool.molecular_dynamics_subcategory),
    "Every curated Molecular Dynamics application must have exactly one workflow subcategory.");
assert.ok(html.includes('id="molecular-dynamics-subcategory-section"') &&
    html.includes('id="molecular-dynamics-subcategory-filters"'),
    "The Molecular Dynamics subcategory chip group must be present in the catalogue page.");
assert.ok(script.includes("MOLECULAR_DYNAMICS_SUBCATEGORIES") &&
    script.includes("populateMolecularDynamicsSubcategoryFilters") &&
    script.includes('params.set("subcategory", state.subcategory)') &&
    script.includes('params.get("subcategory")'),
    "Molecular Dynamics subcategory filters must be interactive and shareable through URL state.");
const molecularDynamicsResources = tools.filter(tool =>
    tool.catalogue === "resource" &&
    (tool.domain || []).includes("molecular-dynamics")
);
for (const name of ["MDAnalysis", "Open Force Field (Sage)", "PyMBAR", "deeptime"]) {
    assert.ok(molecularDynamicsResources.some(tool => tool.name === name),
        "Missing supporting Molecular Dynamics library: " + name);
}
for (const id of ["mdweb", "pyemma", "dynamut2", "fpocket", "mdpocket", "povme"]) {
    const record = tools.find(tool => tool.id === id);
    if (record) assert.ok(!(record.domain || []).includes("molecular-dynamics"),
        id + " should not be listed as a primary Molecular Dynamics tool.");
}
const openmm = tools.find(tool => tool.id === "openmm");
assert.equal(openmm.catalogue, "app", "OpenMM should be categorized as a primary simulation application.");
assert.deepEqual(openmm.domain, ["molecular-dynamics"],
    "OpenMM should not be duplicated in the supporting libraries category.");
const charmmGui = tools.find(tool => tool.id === "charmm-gui");
assert.equal(charmmGui.catalogue, "app", "CHARMM-GUI is a system-preparation web application.");
const mdFeatured = featuredCatalogue.domains["molecular-dynamics"].tools;
assert.equal(mdFeatured.length, 22, "The Molecular Dynamics Featured shortlist should contain 22 entries.");
for (const tool of molecularDynamicsApps) {
    assert.ok(mdFeatured.includes(tool.id),
        "Every curated Molecular Dynamics application should appear in the featured shortlist: " + tool.id);
}
assert.ok(html.includes('js/catalogue.js?v=25'),
    "The page should load the updated Molecular Dynamics-aware catalogue renderer.");


const cheminformaticsApps = tools.filter(tool =>
    tool.catalogue === "app" && (tool.domain || []).includes("cheminformatics")
);
assert.equal(cheminformaticsApps.length, 8,
    "Cheminformatics should contain exactly eight curated applications.");
const expectedCheminformaticsIds = [
    "catalist", "datawarrior", "knime", "ketcher",
    "open-babel", "dimorphite-dl", "chembl-beaker", "assayer-opsin"
].sort();
assert.deepEqual(cheminformaticsApps.map(tool => tool.id).sort(), expectedCheminformaticsIds,
    "Cheminformatics must contain only the agreed medicinal-chemistry shortlist.");
const cheminformaticsSubcategoryCounts = {
    "structure-drawing-conversion-name-resolution": 3,
    "structure-standardization-protonation": 2,
    "sar-compound-analysis-workflows": 3
};
for (const [subcategory, expectedCount] of Object.entries(cheminformaticsSubcategoryCounts)) {
    const count = cheminformaticsApps.filter(tool => tool.cheminformatics_subcategory === subcategory).length;
    assert.equal(count, expectedCount,
        "Incorrect Cheminformatics subcategory count for " + subcategory + ".");
}
assert.ok(cheminformaticsApps.every(tool => tool.cheminformatics_subcategory),
    "Every curated Cheminformatics application must have exactly one workflow subcategory.");
assert.ok(html.includes('id="cheminformatics-subcategory-section"') &&
    html.includes('id="cheminformatics-subcategory-filters"'),
    "The Cheminformatics subcategory chip group must be present in the catalogue page.");
assert.ok(script.includes("CHEMINFORMATICS_SUBCATEGORIES") &&
    script.includes("populateCheminformaticsSubcategoryFilters") &&
    script.includes('params.set("subcategory", state.subcategory)') &&
    script.includes('params.get("subcategory")'),
    "Cheminformatics subcategory filters must be interactive and shareable through URL state.");
const cheminformaticsResources = tools.filter(tool =>
    tool.catalogue === "resource" && (tool.domain || []).includes("cheminformatics")
);
for (const name of ["RDKit", "Datamol", "ChEMBL", "PubChem"]) {
    assert.ok(cheminformaticsResources.some(tool => tool.name === name),
        "Missing supporting Cheminformatics toolkit/data source: " + name);
}
for (const id of ["lillymol", "chemfp", "tmap", "padel", "molscribe", "chemminetools", "mordred", "cdk"]) {
    const record = tools.find(tool => tool.id === id);
    if (record) assert.ok(!(record.domain || []).includes("cheminformatics"),
        id + " should not be included in the tightly curated Cheminformatics category.");
}
const opsin = tools.find(tool => tool.id === "assayer-opsin");
assert.equal(opsin.license, "MIT", "OPSIN should reflect its official MIT licence.");
assert.equal(opsin.catalogue, "app", "OPSIN is a practical name-to-structure tool.");
const beaker = tools.find(tool => tool.id === "chembl-beaker");
assert.equal(beaker.catalogue, "app", "ChEMBL Beaker is an API application, not the ChEMBL database.");
assert.ok((beaker.interface || []).includes("api"),
    "ChEMBL Beaker should be classified as an API-facing service.");
const cheminformaticsFeatured = featuredCatalogue.domains["cheminformatics"].tools;
assert.equal(cheminformaticsFeatured.length, 8,
    "The Cheminformatics Featured selection should contain eight applications.");
assert.deepEqual(cheminformaticsFeatured.slice().sort(), expectedCheminformaticsIds,
    "The Cheminformatics Featured selection must match the curated application shortlist.");


const deNovoDesignApps = tools.filter(tool =>
    tool.catalogue === "app" && (tool.domain || []).includes("de-novo-design")
);
assert.equal(deNovoDesignApps.length, 6,
    "De Novo Design should contain exactly six curated applications.");
const expectedDeNovoIds = [
    "reinvent4", "drugex", "crem-pharm", "fragmenstein", "synthemol", "rxnflow"
].sort();
assert.deepEqual(deNovoDesignApps.map(tool => tool.id).sort(), expectedDeNovoIds,
    "De Novo Design must contain only the agreed six medicinal-chemistry tools.");
const deNovoSubcategoryCounts = {
    "goal-directed-multiobjective-generation": 2,
    "pharmacophore-fragment-guided-design": 2,
    "synthesis-aware-generation": 2
};
for (const [subcategory, expectedCount] of Object.entries(deNovoSubcategoryCounts)) {
    const count = deNovoDesignApps.filter(tool => tool.de_novo_design_subcategory === subcategory).length;
    assert.equal(count, expectedCount,
        "Incorrect De Novo Design subcategory count for " + subcategory + ".");
}
assert.ok(deNovoDesignApps.every(tool => tool.de_novo_design_subcategory),
    "Every curated De Novo Design application must have exactly one workflow subcategory.");
assert.ok(html.includes('id="de-novo-design-subcategory-section"') &&
    html.includes('id="de-novo-design-subcategory-filters"'),
    "The De Novo Design subcategory chip group must be present in the catalogue page.");
assert.ok(script.includes("DE_NOVO_DESIGN_SUBCATEGORIES") &&
    script.includes("populateDeNovoDesignSubcategoryFilters") &&
    script.includes('params.set("subcategory", state.subcategory)') &&
    script.includes('params.get("subcategory")'),
    "De Novo Design subcategory filters must be interactive and shareable through URL state.");
const deNovoResources = tools.filter(tool =>
    tool.catalogue === "resource" && (tool.domain || []).includes("de-novo-design")
);
for (const name of ["GenBench3D", "GuacaMol", "MOSES"]) {
    assert.ok(deNovoResources.some(tool => tool.name === name),
        "Missing selected De Novo Design evaluation resource: " + name);
}
for (const name of [
    "AutoGrow4", "DiffSBDD", "Pocket2Mol", "MolCRAFT", "MolSnapper",
    "DeLinker", "LigBuilder V3", "MolGPT", "GraphINVENT", "SynFormer",
    "SynNet", "STONED-SELFIES", "PocketFlow"
]) {
    const record = tools.find(tool => tool.name === name);
    if (record) assert.ok(!(record.domain || []).includes("de-novo-design"),
        name + " should not be included in the tightly curated De Novo Design category.");
}
const drugEx = tools.find(tool => tool.id === "drugex");
assert.equal(drugEx.license, "MIT", "DrugEx should reflect the current upstream MIT licence.");
assert.ok((drugEx.access || []).includes("open-source"));
const rxnFlow = tools.find(tool => tool.id === "rxnflow");
assert.equal(rxnFlow.license, "MIT", "RxnFlow should reflect the current upstream MIT licence.");
const genBench3D = tools.find(tool => tool.name === "GenBench3D");
assert.equal(genBench3D.catalogue, "resource",
    "GenBench3D should be separated as an evaluation resource rather than a molecule generator.");
const deNovoFeatured = featuredCatalogue.domains["de-novo-design"].tools;
assert.equal(deNovoFeatured.length, 6,
    "The De Novo Design Featured selection should contain six applications.");
assert.deepEqual(deNovoFeatured.slice().sort(), expectedDeNovoIds,
    "The De Novo Design Featured selection must match the curated application shortlist.");

const ligandBasedQsarApps = tools.filter(tool =>
    tool.catalogue === "app" && (tool.domain || []).includes("ligand-based-qsar")
);
assert.equal(ligandBasedQsarApps.length, 10,
    "Ligand-Based and QSAR should contain exactly ten curated applications.");
const expectedLigandBasedQsarIds = [
    "qsartuna", "chemprop", "assayer-qsprpred", "ochem",
    "vega", "pharmit", "swisssimilarity", "datawarrior", "ranqsar", "psearch"
].sort();
assert.deepEqual(ligandBasedQsarApps.map(tool => tool.id).sort(), expectedLigandBasedQsarIds,
    "Ligand-Based and QSAR must contain only the ten selected medicinal-chemistry applications.");
const ligandBasedQsarSubcategoryCounts = {
    "qsar-model-development-prediction": 6,
    "ligand-similarity-virtual-screening": 3,
    "sar-activity-exploration": 1
};
for (const [subcategory, expectedCount] of Object.entries(ligandBasedQsarSubcategoryCounts)) {
    const count = ligandBasedQsarApps.filter(tool => tool.ligand_based_qsar_subcategory === subcategory).length;
    assert.equal(count, expectedCount,
        "Incorrect Ligand-Based and QSAR subcategory count for " + subcategory + ".");
}
assert.ok(ligandBasedQsarApps.every(tool => tool.ligand_based_qsar_subcategory),
    "Every selected Ligand-Based and QSAR application must have exactly one workflow subcategory.");

const admetApps = tools.filter(tool =>
    tool.catalogue === "app" && (tool.domain || []).includes("admet-prediction")
);
assert.equal(admetApps.length, 12,
    "ADMET Prediction should contain exactly twelve curated applications.");
const expectedAdmetIds = [
    "admet-ai", "admetica", "admetlab-3-0", "admetsar3", "deep-pk",
    "pkcsm", "swissadme", "protox-3-0", "assayer-opera", "biotransformer",
    "assayer-open-systems-pharmacology-pk-sim-mobi", "admetshiny"
].sort();
assert.deepEqual(admetApps.map(tool => tool.id).sort(), expectedAdmetIds,
    "ADMET Prediction must contain only the selected applications.");
const admetSubcategoryCounts = {
    "multi-endpoint-adme-profiling": 8,
    "toxicity-safety-prediction": 2,
    "metabolism-metabolite-prediction": 1,
    "mechanistic-pk-pbpk-modelling": 1
};
for (const [subcategory, expectedCount] of Object.entries(admetSubcategoryCounts)) {
    const count = admetApps.filter(tool => tool.admet_prediction_subcategory === subcategory).length;
    assert.equal(count, expectedCount,
        "Incorrect ADMET subcategory count for " + subcategory + ".");
}
assert.ok(admetApps.every(tool => tool.admet_prediction_subcategory),
    "Every selected ADMET application must have exactly one workflow subcategory.");
assert.ok(html.includes('id="admet-prediction-subcategory-section"') &&
    html.includes('id="admet-prediction-subcategory-filters"'),
    "The ADMET workflow filter controls must be present in the catalogue page.");
assert.ok(script.includes("ADMET_PREDICTION_SUBCATEGORIES") &&
    script.includes("populateAdmetPredictionSubcategoryFilters") &&
    script.includes("admet_prediction_subcategory") &&
    script.includes('params.set("subcategory", state.subcategory)') &&
    script.includes('params.get("subcategory")'),
    "ADMET workflow filters must be interactive and shareable through URL state.");

const admetResources = tools.filter(tool =>
    tool.catalogue === "resource" && (tool.domain || []).includes("admet-prediction")
);
for (const name of [
    "Therapeutics Data Commons (TDC)", "OpenADMET Models", "B3DB",
    "DILIrank", "hERG Central", "Tox21", "vNN-ADMET"
]) {
    assert.ok(admetResources.some(tool => tool.name === name),
        "Missing selected ADMET supporting resource: " + name);
}
const admetica = tools.find(tool => tool.id === "admetica");
assert.equal(admetica.license, "MIT", "Admetica should reflect its upstream MIT licence.");
assert.ok((admetica.access || []).includes("open-source"));
const ranqsar = tools.find(tool => tool.id === "ranqsar");
assert.ok(ranqsar && ranqsar.domain.includes("ligand-based-qsar"),
    "RANQSAR must be in the curated Ligand-Based and QSAR shortlist.");
assert.match(ranqsar.license || "", /not specified/i,
    "RANQSAR must not be assigned an unverified SPDX licence.");
assert.ok(!admetResources.some(tool => tool.name === "FAF-Drugs4"),
    "Legacy library-filtering utilities should not enter the ADMET supporting shortlist.");
for (const id of ["plethem", "merlin-expo", "admetboost", "pred-herg"]) {
    const entry = tools.find(tool => tool.id === id);
    if (entry) assert.ok(!(entry.domain || []).includes("admet-prediction"),
        id + " is not part of the curated ADMET application shortlist.");
}

assert.ok(html.includes('id="ligand-based-qsar-subcategory-section"') &&
    html.includes('id="ligand-based-qsar-subcategory-filters"'),
    "The Ligand-Based and QSAR subcategory chip group must be present in the catalogue page.");
assert.ok(script.includes("LIGAND_BASED_QSAR_SUBCATEGORIES") &&
    script.includes("populateLigandBasedQsarSubcategoryFilters") &&
    script.includes("ligand_based_qsar_subcategory") &&
    script.includes('params.set("subcategory", state.subcategory)') &&
    script.includes('params.get("subcategory")'),
    "Ligand-Based and QSAR subcategory filters must be interactive and shareable through URL state.");

const ligandBasedQsarResources = tools.filter(tool =>
    tool.catalogue === "resource" && (tool.domain || []).includes("ligand-based-qsar")
);
for (const name of [
    "DataSAIL", "QsarDB", "ChEMBL", "PubChem", "MoleculeNet",
    "Therapeutics Data Commons (TDC)", "DeepChem", "molfeat", "RDKit"
]) {
    assert.ok(ligandBasedQsarResources.some(tool => tool.name === name),
        "Missing selected Ligand-Based and QSAR supporting resource: " + name);
}
const dataSail = tools.find(tool => tool.name === "DataSAIL");
assert.equal(dataSail.catalogue, "resource", "DataSAIL is a validation/splitting library, not an end-user QSAR application.");
assert.equal(dataSail.license, "MIT", "DataSAIL should reflect its upstream MIT licence.");
const qsarDb = tools.find(tool => tool.name === "QsarDB");
assert.equal(qsarDb.catalogue, "resource", "QsarDB is a model/data repository, not a QSAR predictor.");
assert.match(qsarDb.license || "", /model-specific/i, "QsarDB should preserve model-specific reuse terms.");

const qsarTuna = tools.find(tool => tool.id === "qsartuna");
assert.equal(qsarTuna.license, "Apache-2.0", "QSARtuna should reflect its declared Apache-2.0 project metadata.");
const chemprop = tools.find(tool => tool.id === "chemprop");
assert.equal(chemprop.license, "MIT", "Chemprop should reflect its upstream MIT licence.");
const qsprpred = tools.find(tool => tool.id === "assayer-qsprpred");
assert.equal(qsprpred.license, "MIT", "QSPRpred should reflect its upstream MIT licence.");
assert.ok((qsprpred.access || []).includes("open-source"));
const ligandBasedFeatured = featuredCatalogue.domains["ligand-based-qsar"].tools;
assert.equal(ligandBasedFeatured.length, 10,
    "The Ligand-Based and QSAR Featured selection should contain ten applications.");
assert.deepEqual(ligandBasedFeatured.slice().sort(), expectedLigandBasedQsarIds,
    "The Ligand-Based and QSAR Featured selection must match the curated application shortlist.");
for (const name of [
    "AIMSim", "Align-it", "BR-SAScore", "LIGSIFT", "LS-align",
    "Open3DQSAR", "OptiPharm", "PaDEL-Descriptor", "PharmaGist",
    "SHAFTS", "Shape-it", "WEGA", "ZINCPharmer"
]) {
    const record = tools.find(tool => tool.name === name);
    if (record) assert.ok(!(record.domain || []).includes("ligand-based-qsar"),
        name + " should not be included in the practical Ligand-Based and QSAR shortlist.");
}



const retrosynthesisApps = tools.filter(tool =>
    tool.catalogue === "app" && (tool.domain || []).includes("retrosynthesis")
);
assert.equal(retrosynthesisApps.length, 7,
    "Retrosynthesis should contain exactly seven curated applications.");
const expectedRetrosynthesisIds = [
    "aizynthfinder", "assayer-askcos", "assayer-synplanner",
    "rxn-sandbox", "assayer-ibm-rxn-for-chemistry", "retrobiocat", "renkin"
].sort();
assert.deepEqual(retrosynthesisApps.map(tool => tool.id).sort(), expectedRetrosynthesisIds,
    "Retrosynthesis must contain only the selected route-planning applications.");
const retrosynthesisSubcategoryCounts = {
    "multi-step-retrosynthetic-route-planning": 6,
    "biocatalytic-pathway-planning": 1
};
for (const [subcategory, expectedCount] of Object.entries(retrosynthesisSubcategoryCounts)) {
    const count = retrosynthesisApps.filter(tool => tool.retrosynthesis_subcategory === subcategory).length;
    assert.equal(count, expectedCount,
        "Incorrect Retrosynthesis subcategory count for " + subcategory + ".");
}
assert.ok(retrosynthesisApps.every(tool => tool.retrosynthesis_subcategory),
    "Every selected Retrosynthesis application must have exactly one workflow subcategory.");
assert.ok(html.includes('id="retrosynthesis-subcategory-section"') &&
    html.includes('id="retrosynthesis-subcategory-filters"'),
    "Retrosynthesis workflow filter controls must be present in the catalogue page.");
assert.ok(script.includes("RETROSYNTHESIS_SUBCATEGORIES") &&
    script.includes("populateRetrosynthesisSubcategoryFilters") &&
    script.includes("retrosynthesis_subcategory") &&
    script.includes('params.set("subcategory", state.subcategory)') &&
    script.includes('params.get("subcategory")'),
    "Retrosynthesis workflow filters must be interactive and shareable through URL state.");

const retrosynthesisResources = tools.filter(tool =>
    tool.catalogue === "resource" && (tool.domain || []).includes("retrosynthesis")
);
for (const name of [
    "AiZynthModels", "Syntheseus", "LinChemIn", "PaRoutes", "RetroRules",
    "RAscore", "BR-SAScore", "SCScore", "SYBA", "USPTO Patent Reaction Dataset"
]) {
    assert.ok(retrosynthesisResources.some(tool => tool.name === name),
        "Missing selected Retrosynthesis supporting resource: " + name);
}
const brSAScore = tools.find(tool => tool.id === "br-sascore");
assert.equal(brSAScore.catalogue, "resource",
    "BR-SAScore estimates accessibility; it is not a retrosynthetic route planner.");
const synplanner = tools.find(tool => tool.id === "assayer-synplanner");
assert.equal(synplanner.license, "MIT", "SynPlanner should reflect its upstream MIT licence.");
assert.equal(synplanner.retrosynthesis_subcategory, "multi-step-retrosynthetic-route-planning");
const rxnSandbox = tools.find(tool => tool.id === "rxn-sandbox");
assert.match(rxnSandbox.license || "", /OpenMDW-1\.1/i,
    "RXN-Sandbox must preserve its distinct model-materials licence.");
assert.match(rxnSandbox.license || "", /code licence not specified/i,
    "RXN-Sandbox must not be assigned an unverified software licence.");
const rxnWeb = tools.find(tool => tool.id === "assayer-ibm-rxn-for-chemistry");
assert.equal(rxnWeb.name, "RXN for Chemistry",
    "The discontinued IBM endpoint must be relabelled to the current hosted RXN for Chemistry service.");
assert.match(rxnWeb.website || "", /rxn\.app\.accelerate\.science/i);
assert.ok((rxnWeb.access || []).includes("free-web"),
    "RXN for Chemistry's no-cost UI tier should be identified as free web access.");
assert.match(rxnWeb.notes || "", /28 October 2026/,
    "The retired IBM-hosted endpoint should be distinguished from the current service.");
const askcos = tools.find(tool => tool.id === "assayer-askcos");
assert.match(askcos.license || "", /MPL-2\.0.*CC BY-NC-SA/i,
    "ASKCOS code and model/data licensing must be distinguished.");
for (const name of [
    "Chemical.AI", "Spaya", "SYNTHIA", "Graph2Edits", "LocalRetro",
    "MEGAN", "SynNet", "LillyMol", "Molecular Transformer", "Chemformer", "Retro*"
]) {
    const record = tools.find(tool => tool.name === name);
    if (record) assert.ok(!(record.domain || []).includes("retrosynthesis"),
        name + " should not be included in the practical retrosynthesis shortlist.");
}
assert.deepEqual(featuredCatalogue.domains["synthesis-reaction-design"].tools, [
    "aizynthfinder", "assayer-askcos", "assayer-synplanner",
    "rxn-sandbox", "assayer-ibm-rxn-for-chemistry", "retrobiocat", "renkin"
], "The Synthesis Planning Featured selection must match the seven curated applications.");


const nomenclatureApps = tools.filter(tool =>
    tool.catalogue === "app" && (tool.domain || []).includes("nomenclature-format-conversion")
);
assert.equal(nomenclatureApps.length, 8,
    "Nomenclature and Format Conversion should contain exactly eight curated applications.");
const expectedNomenclatureIds = [
    "catalist", "assayer-opsin", "nci-chemical-identifier-resolver", "orthonym",
    "openclatura", "iupac-name", "open-babel", "pubchem-identifier-exchange"
].sort();
assert.deepEqual(nomenclatureApps.map(tool => tool.id).sort(), expectedNomenclatureIds,
    "Nomenclature and Format Conversion must contain only the selected applications.");
const nomenclatureSubcategoryCounts = {
    "integrated-identity-and-file-workflows": 1,
    "name-to-structure-resolution": 2,
    "structure-to-iupac-name-generation": 2,
    "bidirectional-browser-nomenclature": 1,
    "molecular-file-and-batch-identifier-conversion": 2
};
for (const [subcategory, expectedCount] of Object.entries(nomenclatureSubcategoryCounts)) {
    const count = nomenclatureApps.filter(tool =>
        tool.nomenclature_format_conversion_subcategory === subcategory
    ).length;
    assert.equal(count, expectedCount,
        "Incorrect Nomenclature and Format Conversion subcategory count for " + subcategory + ".");
}
assert.ok(nomenclatureApps.every(tool => tool.nomenclature_format_conversion_subcategory),
    "Every selected nomenclature/conversion application must have exactly one workflow subcategory.");
assert.ok(html.includes('id="nomenclature-format-conversion-subcategory-section"') &&
    html.includes('id="nomenclature-format-conversion-subcategory-filters"'),
    "Nomenclature and Format Conversion workflow filter controls must be present.");
assert.ok(script.includes("NOMENCLATURE_FORMAT_CONVERSION_SUBCATEGORIES") &&
    script.includes("populateNomenclatureFormatConversionSubcategoryFilters") &&
    script.includes("nomenclature_format_conversion_subcategory") &&
    script.includes('params.set("subcategory", state.subcategory)') &&
    script.includes('params.get("subcategory")'),
    "Nomenclature and Format Conversion filters must be interactive and shareable through URL state.");
assert.ok(script.includes("nomenclature_format_conversion_subcategory === state.subcategory"),
    "The catalogue result filter must apply the selected nomenclature subcategory to applications.");
const nomenclatureResources = tools.filter(tool =>
    tool.catalogue === "resource" && (tool.domain || []).includes("nomenclature-format-conversion")
);
for (const name of ["RDKit", "Chemistry Development Kit", "InChI Software", "PubChem"]) {
    assert.ok(nomenclatureResources.some(tool => tool.name === name),
        "Missing selected nomenclature/identifier supporting resource: " + name);
}
const catalist = tools.find(tool => tool.id === "catalist");
assert.ok((catalist.tasks || []).includes("name-to-structure") &&
    (catalist.tasks || []).includes("chemical-file-conversion"),
    "CataList should be indexed for name/identifier resolution and chemical file conversion.");
assert.equal(catalist.nomenclature_format_conversion_subcategory,
    "integrated-identity-and-file-workflows");
const nomenclatureOpsin = tools.find(tool => tool.id === "assayer-opsin");
assert.equal(nomenclatureOpsin.license, "MIT", "OPSIN should retain its official MIT licence.");
const orthonym = tools.find(tool => tool.id === "orthonym");
assert.equal(orthonym.license, "MIT", "Orthonym should use its upstream MIT licence.");
assert.match(orthonym.notes || "", /OPSIN round-trip/i);
const openclatura = tools.find(tool => tool.id === "openclatura");
assert.equal(openclatura.license, "MIT", "OpenClatura should use its upstream MIT licence.");
assert.match(openclatura.status || "", /beta/i, "OpenClatura should retain its beta status.");
const openBabel = tools.find(tool => tool.id === "open-babel");
assert.equal(openBabel.license, "GPL-2.0");
const inchiSoftware = tools.find(tool => tool.id === "inchi-software");
assert.equal(inchiSoftware.catalogue, "resource",
    "InChI Software should be a supporting identifier resource, not a primary application.");
assert.equal(inchiSoftware.resource_type, "library");
assert.equal(featuredCatalogue.domains["nomenclature-format-conversion"].tools.length, 8,
    "The Nomenclature and Format Conversion Featured group must contain all eight selected applications.");
assert.deepEqual(featuredCatalogue.domains["nomenclature-format-conversion"].tools.slice().sort(),
    expectedNomenclatureIds,
    "The Nomenclature and Format Conversion Featured selection must match the curated application shortlist.");


const librariesDatasets = tools.filter(tool =>
    tool.catalogue === "resource" && (tool.domain || []).includes("libraries-datasets")
);
assert.equal(librariesDatasets.length, 67,
    "Libraries and Datasets should contain exactly 67 curated supporting resources.");
const lotusResources = librariesDatasets.filter(tool =>
    String(tool.name || "").toLowerCase().includes("lotus")
);
assert.equal(lotusResources.length, 1,
    "LOTUS should appear only once; the primary Natural Products Online record is retained.");
assert.ok(librariesDatasets.every(tool => tool.libraries_datasets_subcategory),
    "Every selected Libraries and Datasets resource must have exactly one subcategory.");
assert.ok(librariesDatasets.every(tool => ["library", "database", "dataset"].includes(
    String(tool.resource_type || tool.type || "").toLowerCase()
)), "Libraries and Datasets must contain only genuine libraries, databases and datasets.");
const librariesDatasetsApps = tools.filter(tool =>
    tool.catalogue === "app" && (tool.domain || []).includes("libraries-datasets")
);
assert.deepEqual(librariesDatasetsApps.map(tool => tool.id), ["dubs"],
    "DUBS should be the only retained benchmark-set generation application.");
const librarySubcategoryCounts = {
    "core-cheminformatics-libraries": 6,
    "drug-discovery-ml-libraries": 3,
    "molecular-modelling-libraries": 5,
    "compound-and-natural-product-collections": 12,
    "bioactivity-target-databases": 8,
    "protein-structure-archives": 8,
    "admet-qsar-benchmarks": 10,
    "structure-based-benchmarks": 11,
    "generative-and-reaction-datasets": 4
};
for (const [subcategory, expectedCount] of Object.entries(librarySubcategoryCounts)) {
    const count = librariesDatasets.filter(tool => tool.libraries_datasets_subcategory === subcategory).length;
    assert.equal(count, expectedCount,
        "Incorrect Libraries and Datasets subcategory count for " + subcategory + ".");
}
const priorityIds = librariesDatasets.slice().sort((a, b) =>
    a.libraries_datasets_priority - b.libraries_datasets_priority
).map(tool => tool.id);
assert.deepEqual(priorityIds.slice(0, 6), [
    "rdkit", "deepchem", "therapeutics-data-commons", "cdk", "datamol", "molfeat"
], "The most broadly useful chemistry and drug-discovery libraries should appear first.");
assert.equal(new Set(librariesDatasets.map(tool => tool.libraries_datasets_priority)).size,
    librariesDatasets.length, "Every selected resource must have a unique display priority.");
for (const id of [
    "papyrus", "b3db", "lit-pcba", "posebusters-benchmark",
    "pdbbind", "moleculenet", "open-reaction-database"
]) {
    assert.ok(librariesDatasets.some(tool => tool.id === id),
        "Missing selected Libraries and Datasets resource: " + id);
}
for (const id of [
    "pharmit", "chemprop", "catalist", "assayer-opsin", "zenodo",
    "figshare", "cytoscape", "chemotion-repository", "genbench3d"
]) {
    const record = tools.find(tool => tool.id === id);
    if (record) assert.ok(!(record.domain || []).includes("libraries-datasets"),
        id + " is an application or platform and must not appear as a supporting resource.");
}
assert.ok(html.includes('id="libraries-datasets-subcategory-section"') &&
    html.includes('id="libraries-datasets-subcategory-filters"'),
    "Libraries and Datasets subcategory filter controls must be present.");
assert.ok(script.includes("LIBRARIES_DATASETS_SUBCATEGORIES") &&
    script.includes("populateLibrariesDatasetsSubcategoryFilters") &&
    script.includes("libraries_datasets_subcategory === state.subcategory") &&
    script.includes('params.set("subcategory", state.subcategory)') &&
    script.includes('params.get("subcategory")'),
    "Libraries and Datasets filters must be interactive and shareable through URL state.");
assert.ok(builder.includes("libraries_datasets_priority") &&
    builder.includes("libraries_datasets_subcategory"),
    "The catalogue builder must assign each selected resource a subcategory and display priority.");
assert.ok(script.includes('if (nextDomain !== state.domain) state.subcategory = "";'),
    "Changing functional categories must reset a workflow-specific subcategory.");


const organizationApps = tools.filter(tool =>
    tool.catalogue === "app" && tool.organization_subcategory
);
const organizationExpectedIds = [
    "catalist", "datawarrior", "open-enventory", "chemotion-eln",
    "elabftw", "openbis", "knime", "nextflow", "zenodo"
];
assert.equal(organizationApps.length, organizationExpectedIds.length,
    "Organization should contain only the nine selected end-user tools.");
const orderedOrganizationAppIds = organizationApps.slice().sort((a, b) =>
    a.organization_priority - b.organization_priority
).map(tool => tool.id);
assert.deepEqual(orderedOrganizationAppIds, organizationExpectedIds,
    "Organization should prioritize CataList and DataWarrior, followed by the selected lab and workflow tools.");
assert.ok(organizationApps.every(tool => tool.organization_subcategory),
    "Every selected Organization application must have exactly one workflow subcategory.");
const organizationResources = tools.filter(tool =>
    tool.catalogue === "resource" && tool.organization_subcategory
);
assert.deepEqual(organizationResources.map(tool => tool.id), ["chemotion-repository"],
    "Chemotion Repository should be the sole supporting resource in Organization.");
assert.ok(organizationResources.every(tool => tool.organization_subcategory),
    "Every selected Organization resource must have exactly one workflow subcategory.");
const organizationAll = [...organizationApps, ...organizationResources];
const organizationSubcategoryCounts = {
    "chemical-inventory-and-compound-data": 3,
    "electronic-lab-notebooks-and-lab-data-management": 3,
    "workflow-construction-and-orchestration": 2,
    "research-data-repositories-and-archiving": 2
};
for (const [subcategory, expectedCount] of Object.entries(organizationSubcategoryCounts)) {
    assert.equal(
        organizationAll.filter(tool => tool.organization_subcategory === subcategory).length,
        expectedCount,
        "Incorrect Organization subcategory count for " + subcategory + "."
    );
}
const organizationFeatured = featuredCatalogue.domains.organization?.tools || [];
assert.deepEqual(organizationFeatured, organizationExpectedIds,
    "Organization Featured selection must match the nine selected applications in priority order.");
for (const name of ["CataList", "DataWarrior"]) {
    assert.ok(organizationApps.some(tool => tool.name === name),
        name + " must remain in Organization.");
}
for (const id of ["labimotion", "rspace-eln", "jupyterlab", "conda", "docker-engine", "git", "github", "snakemake", "galaxy"]) {
    const record = tools.find(tool => tool.id === id);
    if (record) assert.ok(!record.organization_subcategory,
        id + " is a generic utility or unselected platform and should not appear in Organization.");
}
for (const id of ["chemotion-eln", "elabftw", "openbis", "open-enventory", "zenodo", "chemotion-repository"]) {
    const record = tools.find(tool => tool.id === id);
    assert.ok(record && (record.interface || []).includes("web"),
        id + " must be classified as a browser-accessible system.");
}
assert.ok(html.includes('id="organization-subcategory-section"') &&
    html.includes('id="organization-subcategory-filters"'),
    "Organization workflow filter controls must be present in the catalogue page.");
assert.ok(script.includes("ORGANIZATION_SUBCATEGORIES") &&
    script.includes("populateOrganizationSubcategoryFilters") &&
    script.includes("organization_subcategory === state.subcategory") &&
    script.includes("organization_priority") &&
    script.includes("ORGANIZATION_SUBCATEGORY_BY_ID") &&
    script.includes('params.set("subcategory", state.subcategory)') &&
    script.includes('params.get("subcategory")'),
    "Organization workflow filters and priority ordering must be interactive and shareable.");
assert.ok(builder.includes("organization_subcategory") &&
    builder.includes("organization_priority") &&
    builder.includes("organization_keep") &&
    builder.includes("organization_resources"),
    "The catalogue builder must enforce the curated Organization shortlist and subcategory metadata.");


const newCatalogueIds = [
    "penzene", "chemdraft", "chemweave", "reshiki", "kendraw", "elk-draw",
    "nmrcanvas-ashiflabs", "nmrium", "spinlab", "chemex", "multinmrfit",
    "nmrglue", "makeshift", "drydock", "psearch", "admetshiny", "opendde", "renkin"
];
for (const id of newCatalogueIds) {
    assert.ok(tools.some(tool => tool.id === id),
        "The new-tools expansion is missing " + id + ".");
}
const visualizationNewApps = tools.filter(tool =>
    tool.catalogue === "app" && (tool.domain || []).includes("visualization") &&
    ["penzene", "chemdraft", "chemweave", "reshiki", "kendraw", "elk-draw",
        "nmrcanvas-ashiflabs", "nmrium", "chemex", "multinmrfit"].includes(tool.id)
);
assert.equal(visualizationNewApps.length, 10,
    "Visualization should include ten new end-user chemical drawing/NMR applications.");
const nmrLibraries = ["spinlab", "nmrglue", "makeshift"].map(id => tools.find(tool => tool.id === id));
assert.ok(nmrLibraries.every(tool =>
    tool && tool.catalogue === "resource" && tool.resource_type === "library" &&
    (tool.tasks || []).includes("nmr-spectroscopy-processing")),
    "SpinLab, nmrglue, and Makeshift should appear as supporting NMR libraries.");
assert.equal(tools.find(tool => tool.id === "elk-draw").source_available, false,
    "Elk_Draw must not be presented as open-source.");
assert.match(tools.find(tool => tool.id === "elk-draw").license, /proprietary/i);
assert.equal(tools.find(tool => tool.id === "nmrcanvas-ashiflabs").source_available, false,
    "NMRcanvas must not be presented as open-source.");
assert.match(tools.find(tool => tool.id === "nmrcanvas-ashiflabs").license, /proprietary/i);
assert.match(tools.find(tool => tool.id === "opendde").license, /OpenDDE-v2 Community License/i,
    "OpenDDE's v2 weight restrictions must remain explicit.");
assert.ok((tools.find(tool => tool.id === "drydock").verification || {}).status === "under-review",
    "Drydock's early-stage status should be visible in its verification metadata.");
assert.ok(script.includes('"nmr-spectroscopy-processing": ["visualization"]') &&
    builder.includes('"nmr-spectroscopy-processing": ["visualization"]'),
    "NMR spectroscopy tasks must map to the Visualization and Drawing category.");


const earlyDiscoverySections = {
    "target-identification": {
        apps: 25, resources: 9, field: "target_identification_subcategory",
        counts: {
            "target-evidence-and-biological-context": 9,
            "ligand-based-target-prediction": 15,
            "chemical-and-bioactivity-data-exploration": 1,
            "target-and-disease-evidence-databases": 5,
            "receptor-and-kinase-reference-resources": 4
        }
    },
    "protein-structures": {
        apps: 37, resources: 18, field: "protein_structures_subcategory",
        counts: {
            "protein-structure-and-complex-prediction": 11,
            "protein-antibody-and-peptide-design": 13,
            "structure-search-preparation-and-visualization": 9,
            "protein-complex-and-interface-modelling": 4,
            "experimental-structure-archives-and-validation": 8,
            "predicted-and-comparative-protein-resources": 5,
            "specialized-protein-and-nucleic-acid-collections": 5
        }
    },
    "visualization": {
        apps: 41, resources: 16, field: "visualization_subcategory",
        counts: {
            "chemical-structure-and-reaction-drawing": 12,
            "molecular-and-protein-visualization": 14,
            "protein-ligand-interaction-visualization": 6,
            "nmr-spectroscopy-processing-and-analysis": 5,
            "chemical-data-and-assay-visualization": 3,
            "molecular-visualization-libraries": 4,
            "nmr-data-and-processing-libraries": 3,
            "biological-and-screening-data-visualization": 6,
            "trajectory-and-structure-analysis-libraries": 1,
            "structural-reference-resources": 2,
            "protein-structure-search-and-comparison": 1
        }
    },
    "binding-pockets": {
        apps: 44, resources: 10, field: "binding_pockets_subcategory",
        counts: {
            "cavity-and-pocket-detection": 13,
            "cryptic-allosteric-and-dynamic-pockets": 10,
            "pocket-mapping-and-interface-analysis": 12,
            "pocket-guided-docking-and-design": 9,
            "pocket-and-metal-site-databases": 7,
            "binding-site-benchmarks-and-curated-datasets": 3
        }
    }
};
for (const [category, config] of Object.entries(earlyDiscoverySections)) {
    const records = tools.filter(tool => (tool.domain || []).includes(category));
    const apps = records.filter(tool => tool.catalogue === "app");
    const resources = records.filter(tool => tool.catalogue === "resource");
    assert.equal(apps.length, config.apps, category + " application count changed unexpectedly.");
    assert.equal(resources.length, config.resources, category + " supporting-resource count changed unexpectedly.");
    assert.ok(records.every(tool => tool[config.field]),
        category + " contains a record without a workflow subcategory.");
    const grouped = Object.fromEntries(Object.keys(config.counts).map(id => [
        id, records.filter(tool => tool[config.field] === id).length
    ]));
    assert.deepEqual(grouped, config.counts, category + " subcategory assignments or counts are incomplete.");
    assert.ok(html.includes('id="' + category + '-subcategory-section"') &&
        html.includes('id="' + category + '-subcategory-filters"'),
        category + " subcategory filter controls are missing.");
    assert.ok(script.includes(config.field) &&
        script.includes(config.field.replace("_subcategory", "_priority")),
        category + " subcategory filtering and ordering are not configured.");
}
const targetFtmap = tools.find(tool => tool.name === "FTMap");
assert.ok(targetFtmap && !(targetFtmap.domain || []).includes("target-identification") &&
    (targetFtmap.domain || []).includes("binding-pockets"),
    "FTMap belongs in Binding Pockets rather than Target Identification.");
const targetProteinsPlus = tools.find(tool => tool.name === "ProteinsPlus / DoGSiteScorer");
assert.ok(targetProteinsPlus && !(targetProteinsPlus.domain || []).includes("target-identification") &&
    (targetProteinsPlus.domain || []).includes("binding-pockets"),
    "ProteinsPlus / DoGSiteScorer belongs in Binding Pockets rather than Target Identification.");
const duplicatePymol = tools.find(tool => tool.id === "pymol-open-source-build");
assert.ok(duplicatePymol && !(duplicatePymol.domain || []).includes("visualization"),
    "The duplicate PyMOL open-source-build card should be consolidated into the canonical PyMOL Open-Source entry.");
const visualizationAppsOrdered = tools.filter(tool =>
    tool.catalogue === "app" && (tool.domain || []).includes("visualization")
).slice().sort((a, b) => a.visualization_priority - b.visualization_priority);
assert.equal(visualizationAppsOrdered[0].id, "catalist",
    "CataList must be the first Visualization and Drawing application.");
assert.equal(featuredCatalogue.domains.visualization.tools[0], "catalist",
    "CataList must be first in the Visualization featured list.");
const foldseekVisualization = tools.find(tool => tool.id === "foldseek");
const molveVisualization = tools.find(tool => tool.id === "molve");
const breezeVisualization = tools.find(tool => tool.id === "assayer-breeze");
assert.ok(breezeVisualization && breezeVisualization.catalogue === "app" &&
    breezeVisualization.visualization_subcategory === "chemical-data-and-assay-visualization",
    "BREEZE should remain a Visualization application in the chemical-data and assay group.");
assert.ok(foldseekVisualization && (foldseekVisualization.domain || []).includes("visualization") &&
    foldseekVisualization.visualization_subcategory === "protein-structure-search-and-comparison",
    "Foldseek should remain in Visualization under protein structure search and comparison.");
assert.ok(molveVisualization && (molveVisualization.domain || []).includes("visualization") &&
    molveVisualization.visualization_subcategory === "chemical-data-and-assay-visualization",
    "MolVE should remain in Visualization under chemical-data visualization.");
assert.ok((foldseekVisualization.domain || []).includes("protein-structures") &&
    (foldseekVisualization.domain || []).includes("binding-pockets"),
    "Foldseek should retain its Protein Structures and Binding Pockets memberships.");
assert.ok(builder.includes('"target-identification": ("target_identification_subcategory"') &&
    builder.includes('"protein-structures": ("protein_structures_subcategory"') &&
    builder.includes('"visualization": ("visualization_subcategory"') &&
    builder.includes('"binding-pockets": ("binding_pockets_subcategory"'),
    "The catalogue builder must assign the four new curated subcategories.");
assert.ok(script.includes("CURATED_CATEGORY_SUBCATEGORIES") &&
    script.includes("populateCuratedSubcategoryFilters") &&
    script.includes("CURATED_SUBCATEGORY_BY_ID") &&
    script.includes("validCuratedSubcategory"),
    "All four curated subcategory chip filters must be interactive, URL-shareable and reflected in the active filter summary.");

console.log("Catalogue tests passed: all entries are categorized, legacy taxonomy is normalized, all 14 category labels appear, and tools are separated from supporting resources.");
