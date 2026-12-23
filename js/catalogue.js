(function () {
    "use strict";

    const CATEGORY_ORDER = [
        { id: "target-identification", label: "Target Identification" },
        { id: "protein-structures", label: "Protein Structures" },
        { id: "visualization", label: "Visualization and Drawing" },
        { id: "binding-pockets", label: "Binding Pockets" },
        { id: "structure-based", label: "Structure-Based" },
        { id: "molecular-dynamics", label: "Molecular Dynamics" },
        { id: "cheminformatics", label: "Cheminformatics" },
        { id: "de-novo-design", label: "De Novo Design" },
        { id: "ligand-based-qsar", label: "Ligand-Based and QSAR" },
        { id: "admet-prediction", label: "ADMET Prediction" },
        { id: "retrosynthesis", label: "Retrosynthesis" },
        { id: "nomenclature-format-conversion", label: "Nomenclature and Format Conversion" },
        { id: "libraries-datasets", label: "Libraries and Datasets" },
        { id: "organization", label: "Organization" }
    ];
    const CATEGORY_IDS = CATEGORY_ORDER.map(item => item.id);
    const CATEGORY_BY_ID = new Map(CATEGORY_ORDER.map(item => [item.id, item]));
    const STRUCTURE_SUBCATEGORIES = [
        { id: "protein-structure-preparation-target-modelling", label: "A. Protein structure preparation and target modelling" },
        { id: "binding-site-pocket-identification", label: "B. Binding-site and pocket identification" },
        { id: "molecular-docking-virtual-screening", label: "C. Molecular docking and virtual screening" },
        { id: "fragment-based-generative-design", label: "D. Fragment-based and generative structure-based design" },
        { id: "interaction-analysis-pose-validation", label: "E. Protein–ligand interaction analysis and pose validation" }
    ];
    const STRUCTURE_SUBCATEGORY_BY_ID = new Map(STRUCTURE_SUBCATEGORIES.map(item => [item.id, item]));
    const MOLECULAR_DYNAMICS_SUBCATEGORIES = [
        { id: "simulation-engines-workflow-automation", label: "A. Simulation engines and workflow automation" },
        { id: "system-preparation-ligand-parameterisation", label: "B. System preparation and ligand parameterization" },
        { id: "trajectory-analysis-visualization", label: "C. Trajectory analysis and visualization" },
        { id: "enhanced-sampling-free-energy", label: "D. Enhanced sampling and free-energy calculations" }
    ];
    const MOLECULAR_DYNAMICS_SUBCATEGORY_BY_ID = new Map(
        MOLECULAR_DYNAMICS_SUBCATEGORIES.map(item => [item.id, item])
    );
    const CHEMINFORMATICS_SUBCATEGORIES = [
        { id: "structure-drawing-conversion-name-resolution", label: "A. Structure drawing, conversion and name-to-structure" },
        { id: "structure-standardization-protonation", label: "B. Structure standardisation and protonation" },
        { id: "sar-compound-analysis-workflows", label: "C. SAR, compound data and workflow analysis" }
    ];
    const CHEMINFORMATICS_SUBCATEGORY_BY_ID = new Map(
        CHEMINFORMATICS_SUBCATEGORIES.map(item => [item.id, item])
    );
    const DE_NOVO_DESIGN_SUBCATEGORIES = [
        { id: "goal-directed-multiobjective-generation", label: "A. Goal-directed and multi-objective generation" },
        { id: "pharmacophore-fragment-guided-design", label: "B. Pharmacophore- and fragment-guided design" },
        { id: "synthesis-aware-generation", label: "C. Synthesis-aware molecular generation" }
    ];
    const DE_NOVO_DESIGN_SUBCATEGORY_BY_ID = new Map(
        DE_NOVO_DESIGN_SUBCATEGORIES.map(item => [item.id, item])
    );
    const LIGAND_BASED_QSAR_SUBCATEGORIES = [
        { id: "qsar-model-development-prediction", label: "A. QSAR model development and prediction" },
        { id: "ligand-similarity-virtual-screening", label: "B. Ligand similarity and virtual screening" },
        { id: "sar-activity-exploration", label: "C. SAR and activity exploration" }
    ];
    const LIGAND_BASED_QSAR_SUBCATEGORY_BY_ID = new Map(
        LIGAND_BASED_QSAR_SUBCATEGORIES.map(item => [item.id, item])
    );
    const ADMET_PREDICTION_SUBCATEGORIES = [
        { id: "multi-endpoint-adme-profiling", label: "A. Multi-endpoint ADME and physicochemical profiling" },
        { id: "toxicity-safety-prediction", label: "B. Toxicity and safety prediction" },
        { id: "metabolism-metabolite-prediction", label: "C. Metabolism and metabolite prediction" },
        { id: "mechanistic-pk-pbpk-modelling", label: "D. Mechanistic PK and PBPK modelling" }
    ];
    const ADMET_PREDICTION_SUBCATEGORY_BY_ID = new Map(
        ADMET_PREDICTION_SUBCATEGORIES.map(item => [item.id, item])
    );
    const RETROSYNTHESIS_SUBCATEGORIES = [
        { id: "multi-step-retrosynthetic-route-planning", label: "A. Multi-step chemical retrosynthetic planning" },
        { id: "biocatalytic-pathway-planning", label: "B. Biocatalytic pathway planning" }
    ];
    const RETROSYNTHESIS_SUBCATEGORY_BY_ID = new Map(
        RETROSYNTHESIS_SUBCATEGORIES.map(item => [item.id, item])
    );
    const NOMENCLATURE_FORMAT_CONVERSION_SUBCATEGORIES = [
        { id: "integrated-identity-and-file-workflows", label: "A. Integrated identifier and file workflows" },
        { id: "name-to-structure-resolution", label: "B. Chemical name-to-structure resolution" },
        { id: "structure-to-iupac-name-generation", label: "C. Structure-to-IUPAC name generation" },
        { id: "bidirectional-browser-nomenclature", label: "D. Bidirectional browser nomenclature" },
        { id: "molecular-file-and-batch-identifier-conversion", label: "E. Molecular-file and batch identifier conversion" }
    ];
    const NOMENCLATURE_FORMAT_CONVERSION_SUBCATEGORY_BY_ID = new Map(
        NOMENCLATURE_FORMAT_CONVERSION_SUBCATEGORIES.map(item => [item.id, item])
    );
    const LIBRARIES_DATASETS_SUBCATEGORIES = [
        { id: "core-cheminformatics-libraries", label: "A. Core cheminformatics libraries" },
        { id: "drug-discovery-ml-libraries", label: "B. Drug-discovery ML libraries" },
        { id: "molecular-modelling-libraries", label: "C. Molecular modelling and bioinformatics libraries" },
        { id: "compound-and-natural-product-collections", label: "D. Compound and natural-product collections" },
        { id: "bioactivity-target-databases", label: "E. Bioactivity and target databases" },
        { id: "protein-structure-archives", label: "F. Protein structures and biological archives" },
        { id: "admet-qsar-benchmarks", label: "G. ADMET, QSAR and molecular-property datasets" },
        { id: "structure-based-benchmarks", label: "H. Structure-based screening benchmarks" },
        { id: "generative-and-reaction-datasets", label: "I. Generative chemistry and reaction datasets" }
    ];
    const LIBRARIES_DATASETS_SUBCATEGORY_BY_ID = new Map(
        LIBRARIES_DATASETS_SUBCATEGORIES.map(item => [item.id, item])
    );
    const ORGANIZATION_SUBCATEGORIES = [
        { id: "chemical-inventory-and-compound-data", label: "A. Chemical inventory and compound data" },
        { id: "electronic-lab-notebooks-and-lab-data-management", label: "B. Electronic lab notebooks and lab data management" },
        { id: "workflow-construction-and-orchestration", label: "C. Workflow construction and orchestration" },
        { id: "research-data-repositories-and-archiving", label: "D. Research data repositories and archiving" }
    ];
    const ORGANIZATION_SUBCATEGORY_BY_ID = new Map(
        ORGANIZATION_SUBCATEGORIES.map(item => [item.id, item])
    );

    const CURATED_CATEGORY_SUBCATEGORIES = {
    "target-identification": {
        field: "target_identification_subcategory",
        priority: "target_identification_priority",
        section: "#target-identification-subcategory-section",
        container: "#target-identification-subcategory-filters",
        "items": [
            [
                "target-evidence-and-biological-context",
                "A. Target evidence, genetics and pathway context"
            ],
            [
                "ligand-based-target-prediction",
                "B. Ligand-based and chemogenomic target prediction"
            ],
            [
                "chemical-and-bioactivity-data-exploration",
                "C. Chemical and bioactivity data exploration"
            ],
            [
                "target-and-disease-evidence-databases",
                "D. Target, disease and pharmacology databases"
            ],
            [
                "receptor-and-kinase-reference-resources",
                "E. Receptor, kinase and ligand-binding resources"
            ]
        ]
    },
    "protein-structures": {
        field: "protein_structures_subcategory",
        priority: "protein_structures_priority",
        section: "#protein-structures-subcategory-section",
        container: "#protein-structures-subcategory-filters",
        "items": [
            [
                "protein-structure-and-complex-prediction",
                "A. Protein structure and complex prediction"
            ],
            [
                "protein-antibody-and-peptide-design",
                "B. Protein, antibody and peptide design"
            ],
            [
                "structure-search-preparation-and-visualization",
                "C. Structure search, preparation and visualization"
            ],
            [
                "protein-complex-and-interface-modelling",
                "D. Protein-complex, peptide-interface and DNA modelling"
            ],
            [
                "experimental-structure-archives-and-validation",
                "E. Experimental structure archives and validation"
            ],
            [
                "predicted-and-comparative-protein-resources",
                "F. Predicted and comparative protein resources"
            ],
            [
                "specialized-protein-and-nucleic-acid-collections",
                "G. Specialized protein and nucleic-acid collections"
            ]
        ]
    },
    "visualization": {
        field: "visualization_subcategory",
        priority: "visualization_priority",
        section: "#visualization-subcategory-section",
        container: "#visualization-subcategory-filters",
        "items": [
            [
                "chemical-structure-and-reaction-drawing",
                "A. Chemical structure and reaction drawing"
            ],
            [
                "molecular-and-protein-visualization",
                "B. Molecular and protein visualization"
            ],
            [
                "protein-ligand-interaction-visualization",
                "C. Protein–ligand interaction and pose visualization"
            ],
            [
                "nmr-spectroscopy-processing-and-analysis",
                "D. NMR spectroscopy processing and analysis"
            ],
            [
                "chemical-data-and-assay-visualization",
                "E. Chemical data and assay visualization"
            ],
            [
                "molecular-visualization-libraries",
                "F. Molecular visualization libraries"
            ],
            [
                "nmr-data-and-processing-libraries",
                "G. NMR data and processing libraries"
            ],
            [
                "biological-and-screening-data-visualization",
                "H. Biological and screening data visualization resources"
            ],
            [
                "trajectory-and-structure-analysis-libraries",
                "I. Trajectory and structure analysis libraries"
            ],
            [
                "structural-reference-resources",
                "J. Structural reference resources"
            ],
            [
                "protein-structure-search-and-comparison",
                "K. Protein structure search and comparison"
            ]
        ]
    },
    "binding-pockets": {
        field: "binding_pockets_subcategory",
        priority: "binding_pockets_priority",
        section: "#binding-pockets-subcategory-section",
        container: "#binding-pockets-subcategory-filters",
        "items": [
            [
                "cavity-and-pocket-detection",
                "A. Cavity and pocket detection"
            ],
            [
                "cryptic-allosteric-and-dynamic-pockets",
                "B. Cryptic, allosteric and dynamic pockets"
            ],
            [
                "pocket-mapping-and-interface-analysis",
                "C. Pocket mapping and interface analysis"
            ],
            [
                "pocket-guided-docking-and-design",
                "D. Pocket-guided docking and molecular design"
            ],
            [
                "pocket-and-metal-site-databases",
                "E. Pocket and metal-binding site databases"
            ],
            [
                "binding-site-benchmarks-and-curated-datasets",
                "F. Binding-site benchmarks and curated datasets"
            ]
        ]
    }
};
    const CURATED_SUBCATEGORY_BY_ID = new Map(
        Object.values(CURATED_CATEGORY_SUBCATEGORIES).flatMap(config =>
            config.items.map(([id, label]) => [id, { id, label }])
        )
    );

    const state = { domain: "", subcategory: "", access: "", search: "", task: "", view: "featured" };
    let allTools = [];
    let featuredCatalogue = { domains: {} };

    const FEATURED_DOMAIN_MAP = {
        "chemical-structures": ["cheminformatics"],
        "ligand-based-discovery": ["ligand-based-qsar", "de-novo-design"],
        "structure-based-discovery": ["structure-based", "protein-structures", "binding-pockets", "molecular-dynamics"],
        "molecular-properties-admet": ["admet-prediction"],
        "synthesis-reaction-design": ["retrosynthesis"],
        "data-analysis": ["ligand-based-qsar", "libraries-datasets"],
        "visualization-and-interpretation": ["visualization"],
        "visualization": ["visualization"],
        "laboratory-workflows": ["organization"]
    };

    const LEGACY_DOMAIN_MAP = {
        "chemical-structures": ["cheminformatics"],
        "ligand-based-discovery": ["ligand-based-qsar", "de-novo-design"],
        "structure-based-discovery": ["structure-based", "protein-structures", "binding-pockets", "molecular-dynamics"],
        "molecular-properties-admet": ["admet-prediction"],
        "synthesis-reaction-design": ["retrosynthesis"],
        "data-analysis": ["target-identification", "ligand-based-qsar", "libraries-datasets"],
        "visualization-and-interpretation": ["visualization"],
        "visualization": ["visualization"],
        "laboratory-workflows": ["organization"]
    };

    const TASK_CATEGORY_MAP = {
        "target-assessment": ["target-identification"],
        "clinical-evidence": ["target-identification"],
        "bioactivity-analysis": ["target-identification", "ligand-based-qsar"],
        "protein-structure-prediction": ["protein-structures"],
        "protein-preparation": ["protein-structures", "structure-based"],
        "protein-peptide-design": ["de-novo-design", "protein-structures"],
        "molecular-visualization": ["visualization"],
        "three-dimensional-analysis": ["visualization"],
        "trajectory-analysis": ["molecular-dynamics", "visualization"],
        "scientific-visualization": ["visualization"],
        "nmr-spectroscopy-processing": ["visualization"],
        "interaction-analysis": ["structure-based", "visualization"],
        "binding-site-analysis": ["binding-pockets"],
        "ligand-preparation": ["structure-based"],
        "molecular-docking": ["structure-based"],
        "structure-based-screening": ["structure-based"],
        "molecular-dynamics": ["molecular-dynamics"],
        "free-energy": ["molecular-dynamics"],
        "structure-drawing": ["visualization", "cheminformatics"],
        "structure-elucidation": ["cheminformatics"],
        "molecular-descriptors-properties": ["cheminformatics", "admet-prediction"],
        "structure-search": ["cheminformatics"],
        "chemical-space": ["cheminformatics"],
        "data-curation": ["cheminformatics", "organization"],
        "chemical-data-analysis": ["cheminformatics"],
        "quantum-chemistry": ["cheminformatics"],
        "generative-chemistry": ["de-novo-design"],
        "scaffold-analysis": ["de-novo-design", "ligand-based-qsar"],
        "pharmacophore-modelling": ["ligand-based-qsar"],
        "qsar": ["ligand-based-qsar"],
        "ligand-based-screening": ["ligand-based-qsar"],
        "compound-library-search": ["ligand-based-qsar", "libraries-datasets"],
        "machine-learning": ["ligand-based-qsar"],
        "physicochemical-properties": ["admet-prediction"],
        "adme": ["admet-prediction"],
        "toxicity": ["admet-prediction"],
        "drug-likeness": ["admet-prediction"],
        "retrosynthesis": ["retrosynthesis"],
        "reaction-prediction": ["retrosynthesis"],
        "route-planning": ["retrosynthesis"],
        "reaction-analysis": ["retrosynthesis"],
        "benchmarks-datasets": ["libraries-datasets"],
        "inventory-management": ["organization"],
        "chemical-inventory": ["organization"],
        "laboratory-automation": ["organization"],
        "research-infrastructure": ["organization"],
        "workflow-construction": ["organization"],
        "pipeline-execution": ["organization"],
        "structure-conversion": ["nomenclature-format-conversion"]
    };

    const CATEGORY_ALIASES = {
        "target-identification": "target-identification",
        "target-validation": "target-identification",
        "protein-structures": "protein-structures",
        "protein-structure": "protein-structures",
        "visualisation": "visualization",
        "visualization-interpretation": "visualization",
        "binding-pocket": "binding-pockets",
        "binding-site": "binding-pockets",
        "structure-based-discovery": "structure-based",
        "chemical-structures": "cheminformatics",
        "cheminformatics": "cheminformatics",
        "de-novo": "de-novo-design",
        "generative-design": "de-novo-design",
        "ligand-based-and-qsar": "ligand-based-qsar",
        "ligand-based-discovery": "ligand-based-qsar",
        "molecular-properties-admet": "admet-prediction",
        "synthesis-reaction-design": "retrosynthesis",
        "nomenclature-and-format-conversion": "nomenclature-format-conversion",
        "format-conversion": "nomenclature-format-conversion",
        "libraries-and-datasets": "libraries-datasets",
        "data-and-datasets": "libraries-datasets",
        "data-analysis": "target-identification",
        "laboratory-workflows": "organization"
    };

    const CATEGORY_PATTERNS = [
        ["target-identification", /target (identification|assessment|prioriti[sz]ation|validation|discovery|prediction)|target.?druggability|target ranking|target selection|target biology|open targets|gene.?disease association/i],
        ["protein-structures", /protein structure|structure prediction|protein folding|protein model|homology model|alphafold|colabfold|esmfold|protein structure database/i],
        ["binding-pockets", /binding.?pocket|binding.?site|pocket detection|cavity detection|cryptic pocket|p2rank|fpocket|prankweb|dogsitescorer/i],
        ["visualization", /visuali[sz]|molecular graphics|molecular viewer|trajectory viewer|pymol|ngl viewer|3dmol|molstar|scientific graphics/i],
        ["molecular-dynamics", /molecular dynamics|md simulation|trajectory analysis|free.?energy calculation|metadynamics|openmm|gromacs|namd|charmm/i],
        ["structure-based", /docking|virtual screening|pose prediction|pose scoring|protein.?ligand interaction|receptor preparation|structure.?based|redocking|cross.?docking|autodock|gnina|smina|vina|meeko|haddock/i],
        ["cheminformatics", /cheminformatics|chemical structure|molecular fingerprint|similarity search|substructure search|chemical space|molecular descriptor|structure drawing|rdkit|open babel|chemistry toolkit|chemical data/i],
        ["de-novo-design", /de.?novo|generative|molecule generation|molecular design|fragment growing|scaffold decoration|reinvent|synthemol|pocket2mol|targetdiff/i],
        ["ligand-based-qsar", /\bqsar\b|ligand.?based|pharmacophore|structure.?activity relationship|\bsar\b|bioactivity|activity prediction|compound similarity|chemprop|bindingdb/i],
        ["admet-prediction", /\badmet\b|\badme\b|toxicity|pharmacokinetic|drug.?likeness|permeability|solubility|metabolism|clearance|swissadme|pkcs|protox/i],
        ["retrosynthesis", /retro.?synthesis|reaction prediction|synthetic route|route planning|reaction mapping|reaction analysis|synthesis planning|aizynth|rxnmapper/i],
        ["nomenclature-format-conversion", /nomenclature|iupac|chemical name|name.?to.?structure|structure.?to.?name|format conversion|format converter|file format|canonicali[sz]ation|smiles conversion|inchi conversion/i],
        ["libraries-datasets", /\bdataset\b|\bbenchmark\b|compound library|screening collection|reference database|chemical database|bioactivity database|compound catalog/i],
        ["organization", /inventory|lab notebook|laboratory management|workflow|pipeline|scheduler|compute infrastructure|research computing|orchestration|workflow automation|compound management|project management/i]
    ];

    const $ = selector => document.querySelector(selector);

    async function loadCatalogue() {
        try {
            const [response, featuredResponse] = await Promise.all([
                fetch("data/tools.json?v=4"),
                fetch("data/featured_tools.json")
            ]);
            if (!response.ok) throw new Error("Catalogue request failed (HTTP " + response.status + ").");
            if (!featuredResponse.ok) throw new Error("Featured catalogue request failed (HTTP " + featuredResponse.status + ").");
            const payload = await response.json();
            featuredCatalogue = await featuredResponse.json();
            allTools = deduplicateTools(Array.isArray(payload) ? payload : []);
            readUrlState();
            renderAll();
            bindEvents();
        } catch (error) {
            console.error("Could not load ChemIsFree catalogue:", error);
            const count = $("#result-count");
            if (count) count.textContent = "Catalogue unavailable";
            const noResults = $("#no-results");
            if (noResults) {
                noResults.hidden = false;
                noResults.innerHTML = '<span class="no-results-number">ERR</span><h3>Catalogue unavailable.</h3><p>The catalogue could not be loaded. Please refresh the page and try again.</p>';
            }
        }
    }

    function deduplicateTools(items) {
        const ids = new Set();
        return items.filter(tool => {
            const id = String(tool && tool.id || "").trim();
            if (!id || ids.has(id)) return false;
            ids.add(id);
            return true;
        });
    }

    function slugify(value) {
        return String(value || "").toLowerCase().trim()
            .replace(/&/g, " and ")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
    }

    function normalizeCategory(value) {
        const id = slugify(value);
        if (CATEGORY_BY_ID.has(id)) return id;
        if (CATEGORY_ALIASES[id]) return CATEGORY_ALIASES[id];
        if (LEGACY_DOMAIN_MAP[id]) return LEGACY_DOMAIN_MAP[id][0];
        return "";
    }

    function isResource(tool) {
        // Primary catalogue type wins over broad implementation labels.
        if (tool.catalogue === "app") return false;
        if (tool.catalogue === "resource") return true;
        const type = String(tool.resource_type || tool.type || "").toLowerCase();
        return ["library", "database", "dataset", "educational", "tutorial", "resource"].includes(type);
    }

    function firstValidUrl(value) {
        const candidates = Array.isArray(value) ? value : [value];
        for (const candidate of candidates) {
            const url = String(candidate || "").trim();
            if (/^https?:\/\//i.test(url) && url !== "[]") return url;
        }
        return "";
    }

    function getCardOutboundUrl(tool) {
        // Direct links prefer the official website; use the source repository as fallback.
        return firstValidUrl(tool.website) || firstValidUrl(tool.repository);
    }

    function isGtoPdb(tool) {
        const name = String(tool.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
        const id = String(tool.id || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
        return name.includes("gtopdb") || name.includes("guidetopharmacology") ||
            id.includes("gtopdb") || id.includes("guidetopharmacology");
    }

    function isResourceInCurrentView(tool) {
        // GtoPdb is intentionally accessible as a target-identification tool as well
        // as a database; the category view puts it with Tools, while Libraries & Datasets
        // and the all-categories view retain its resource placement.
        if (state.domain === "target-identification" && isGtoPdb(tool)) return false;
        return isResource(tool);
    }

    function resourceTypeName(tool) {
        const value = String(tool.resource_type || tool.type || "").toLowerCase();
        const names = {
            library: "Library", database: "Database", dataset: "Dataset",
            educational: "Resource", tutorial: "Tutorial", resource: "Resource"
        };
        return names[value] || (isResource(tool) ? "Resource" : "Tool");
    }

    function getToolCategories(tool) {
        const assigned = [];
        const add = category => {
            if (category === "organization" && !tool.organization_subcategory) return;
            if (CATEGORY_BY_ID.has(category) && !assigned.includes(category)) assigned.push(category);
        };

        const rawDomains = Array.isArray(tool.domain) ? tool.domain : (tool.domain ? [tool.domain] : []);
        const hasRecognizedRawDomain = rawDomains.some(raw =>
            Boolean(normalizeCategory(raw) || LEGACY_DOMAIN_MAP[slugify(raw)])
        );
        rawDomains.forEach(raw => {
            const canonical = normalizeCategory(raw);
            if (canonical) add(canonical);
            else {
                const legacy = LEGACY_DOMAIN_MAP[slugify(raw)];
                if (legacy) legacy.forEach(add);
            }
        });

        // The build pipeline has already normalised authoritative category membership.
        // Fall back to task inference only when a record has no recognised category at all;
        // otherwise broad legacy task tags can silently repopulate curated shortlists.
        const tasks = Array.isArray(tool.tasks) ? tool.tasks : [];
        if (assigned.length === 0 && !hasRecognizedRawDomain) {
            tasks.forEach(task => (TASK_CATEGORY_MAP[slugify(task)] || []).forEach(add));
        }

        if (assigned.length === 0 && !hasRecognizedRawDomain) {
            const rawCategories = [];
            ["category", "categories", "tags"].forEach(key => {
                if (Array.isArray(tool[key])) rawCategories.push.apply(rawCategories, tool[key]);
                else if (tool[key]) rawCategories.push(tool[key]);
            });
            rawCategories.forEach(value => {
                const canonical = normalizeCategory(value);
                if (canonical) add(canonical);
            });

            const searchable = [
                tool.name, tool.description, tool.type, tool.resource_type,
                ...rawDomains, ...rawCategories
            ].filter(Boolean).join(" ");
            CATEGORY_PATTERNS.forEach(([category, pattern]) => {
                if (pattern.test(searchable)) add(category);
            });
        }

        if (isResource(tool) && tool.libraries_datasets_subcategory) add("libraries-datasets");

        // A recognised raw category can be intentionally hidden by a curated whitelist.
        // Do not infer a different functional category from incidental task tags in that case.
        if (assigned.length === 0 && hasRecognizedRawDomain) return [];
        if (assigned.length === 0) add(isResource(tool) ? "libraries-datasets" : "cheminformatics");
        return CATEGORY_ORDER.map(item => item.id).filter(id => assigned.includes(id));
    }

    function primaryCategory(tool) {
        const categories = getToolCategories(tool);
        return categories.find(id => id !== "libraries-datasets") || categories[0] || "cheminformatics";
    }

    function normalizedTokens(values) {
        return (Array.isArray(values) ? values : [])
            .map(value => String(value || "").toLowerCase().trim().replace(/[\s_]+/g, "-"))
            .filter(Boolean);
    }

    function isOpenSource(tool) {
        const access = normalizedTokens(tool.access);
        const license = String(tool.license || "");
        return tool.source_available === true ||
            access.some(value => ["open-source", "opensource", "source-available", "free-and-open-source"].includes(value)) ||
            /\b(mit|apache|gpl|lgpl|bsd|mpl|agpl|epl|isc|artistic|cc0|unlicense)\b/i.test(license);
    }

    function isCommercial(tool) {
        const access = normalizedTokens(tool.access);
        const pricing = String(tool.pricing || tool.availability || tool.business_model || "").toLowerCase();
        return access.some(value => ["commercial", "paid", "subscription", "freemium", "paid-web", "commercial-license", "subscription-required"].includes(value)) ||
            /\b(commercial|paid|subscription|freemium|enterprise plan)\b/.test(pricing);
    }

    function hasWebInterface(tool) {
        const interfaces = normalizedTokens(tool.interface);
        const platforms = normalizedTokens(tool.platforms);
        return interfaces.some(value => ["web", "browser", "web-ui", "web-interface", "online", "hosted", "web-app"].includes(value)) ||
            platforms.some(value => ["web", "browser", "online"].includes(value));
    }

    function isFree(tool) {
        const access = normalizedTokens(tool.access);
        return access.some(value => ["free", "free-web", "freeware", "open-source", "opensource", "free-and-open-source", "open-access"].includes(value)) || isOpenSource(tool);
    }

    function isFreeWeb(tool) {
        const access = normalizedTokens(tool.access);
        const explicit = access.some(value => ["free-web", "free-online", "free-web-app", "open-access-web"].includes(value));
        return explicit || (isFree(tool) && hasWebInterface(tool) && !isCommercial(tool));
    }

    function matchesAccess(tool, filter) {
        if (!filter) return true;
        if (filter === "open-source") return isOpenSource(tool);
        if (filter === "free") return isFree(tool);
        if (filter === "free-web") return isFreeWeb(tool);
        return true;
    }

    function getStatusBadges(tool) {
        const badges = [];
        if (isOpenSource(tool)) badges.push({ label: "Open source", type: "open-source" });
        if (isCommercial(tool)) badges.push({ label: "Commercial", type: "commercial" });
        else if (isFreeWeb(tool)) badges.push({ label: "Free web", type: "free-web" });
        else if (isFree(tool) && !isOpenSource(tool)) badges.push({ label: "Free", type: "free" });
        return badges.slice(0, 2);
    }

    function buildSearchText(tool) {
        const domainLabels = getToolCategories(tool).map(id => CATEGORY_BY_ID.get(id).label);
        const tasks = (Array.isArray(tool.tasks) ? tool.tasks : []).map(task => String(task).replace(/-/g, " "));
        return [
            tool.name, tool.description, tool.type, tool.resource_type, tool.catalogue,
            tool.license, tool.website, tool.repository, tool.documentation,
            ...(Array.isArray(tool.category) ? tool.category : []),
            ...(Array.isArray(tool.interface) ? tool.interface : []),
            ...(Array.isArray(tool.access) ? tool.access : []),
            ...(Array.isArray(tool.developers) ? tool.developers : []),
            ...(Array.isArray(tool.languages) ? tool.languages : []),
            ...domainLabels, ...tasks
        ].filter(Boolean).join(" ").toLowerCase();
    }

    function getFeaturedIds(domain) {
        const ids = new Set();
        const domains = featuredCatalogue && featuredCatalogue.domains || {};
        Object.entries(domains).forEach(([key, entry]) => {
            const categories = CATEGORY_BY_ID.has(key) ? [key] : (FEATURED_DOMAIN_MAP[key] || []);
            if (domain && !categories.includes(domain)) return;
            const list = entry && Array.isArray(entry.tools) ? entry.tools : [];
            list.forEach(id => ids.add(String(id)));
        });
        return ids;
    }

    function isFeatured(tool) {
        return getFeaturedIds("").has(String(tool && tool.id || ""));
    }

    function getSearchTools() {
        const query = state.search.toLowerCase().trim();
        let tools = query ? allTools.filter(tool => buildSearchText(tool).includes(query)) : allTools.slice();
        if (state.task) {
            tools = tools.filter(tool => (Array.isArray(tool.tasks) ? tool.tasks : [])
                .some(task => slugify(task) === state.task));
        }
        return tools;
    }

    function getViewTools() {
        const tools = getSearchTools();
        if (state.view !== "featured") return tools;
        // Featured curation applies only to applications. Supporting libraries,
        // databases and datasets are not editorially shortlisted: every resource
        // assigned to this category remains visible in both Featured and All views.
        // Scope application filtering to the selected category to avoid cross-category
        // featured tools leaking into this category.
        const featuredIds = getFeaturedIds(state.domain || "");
        return tools.filter(tool =>
            isResourceInCurrentView(tool) ||
            featuredIds.has(String(tool && tool.id || ""))
        );
    }

    function getScopedTools() {
        return getViewTools()
            .filter(tool => !state.domain || getToolCategories(tool).includes(state.domain))
            .filter(tool => !state.subcategory ||
                (CURATED_CATEGORY_SUBCATEGORIES[state.domain]
                    ? tool[CURATED_CATEGORY_SUBCATEGORIES[state.domain].field] === state.subcategory
                    : state.domain === "libraries-datasets"
                        ? tool.libraries_datasets_subcategory === state.subcategory
                        : state.domain === "organization"
                            ? tool.organization_subcategory === state.subcategory
                            : isResourceInCurrentView(tool) ||
                        (state.domain === "molecular-dynamics"
                            ? tool.molecular_dynamics_subcategory === state.subcategory
                            : state.domain === "cheminformatics"
                                ? tool.cheminformatics_subcategory === state.subcategory
                                : state.domain === "de-novo-design"
                                    ? tool.de_novo_design_subcategory === state.subcategory
                                    : state.domain === "ligand-based-qsar"
                                        ? tool.ligand_based_qsar_subcategory === state.subcategory
                                        : state.domain === "admet-prediction"
                                            ? tool.admet_prediction_subcategory === state.subcategory
                                            : state.domain === "retrosynthesis"
                                                ? tool.retrosynthesis_subcategory === state.subcategory
                                                : state.domain === "nomenclature-format-conversion"
                                                    ? tool.nomenclature_format_conversion_subcategory === state.subcategory
                                                    : tool.structure_subcategory === state.subcategory)))
            .filter(tool => matchesAccess(tool, state.access))
            .sort((a, b) => {
                const curatedConfig = CURATED_CATEGORY_SUBCATEGORIES[state.domain];
                if (curatedConfig) {
                    const priority = tool => Number.isFinite(Number(tool[curatedConfig.priority]))
                        ? Number(tool[curatedConfig.priority]) : Number.MAX_SAFE_INTEGER;
                    const orderDifference = priority(a) - priority(b);
                    if (orderDifference) return orderDifference;
                }
                if (state.domain === "libraries-datasets" || state.domain === "organization") {
                    const field = state.domain === "organization" ? "organization_priority" : "libraries_datasets_priority";
                    const priority = tool => Number.isFinite(Number(tool[field]))
                        ? Number(tool[field]) : Number.MAX_SAFE_INTEGER;
                    const orderDifference = priority(a) - priority(b);
                    if (orderDifference) return orderDifference;
                }
                // Keep the primary structural archive first when browsing Protein Structures.
                // The rest of the category remains alphabetically ordered.
                if (state.domain === "protein-structures") {
                    const isPdb = tool => {
                        const id = String(tool && tool.id || "").toLowerCase();
                        const name = String(tool && tool.name || "").toLowerCase();
                        return id === "rcsb-pdb" || name.includes("rcsb protein data bank");
                    };
                    const aIsPdb = isPdb(a);
                    const bIsPdb = isPdb(b);
                    if (aIsPdb !== bIsPdb) return aIsPdb ? -1 : 1;
                }
                return String(a.name || "").localeCompare(String(b.name || ""));
            });
    }

    function populateViewControls() {
        const controls = $("#catalogue-view-controls");
        if (controls) {
            controls.querySelectorAll("[data-view]").forEach(button => {
                const active = button.getAttribute("data-view") === state.view;
                button.classList.toggle("is-active", active);
                button.setAttribute("aria-pressed", active ? "true" : "false");
            });
        }
        // Counts describe the selected category (or the entire catalogue for All areas),
        // independent of the current search term and access/licence filter.
        const categoryTools = state.domain
            ? allTools.filter(tool => getToolCategories(tool).includes(state.domain))
            : allTools;
        const allCount = $("#all-count");
        if (allCount) allCount.textContent = categoryTools.length.toLocaleString();
        // A tool featured anywhere should also be featured in every category it belongs to.
        // Count the global Featured union within this category, not only IDs listed under one group.
        const featuredCount = $("#featured-count");
        if (featuredCount) featuredCount.textContent = categoryTools.filter(tool => getFeaturedIds(state.domain || "").has(String(tool && tool.id || ""))).length.toLocaleString();
    }

    function populateCategoryFilters() {
        const container = $("#category-filters");
        if (!container) return;
        const base = getViewTools();
        const buttons = [
            '<button type="button" class="catalogue-chip' + (!state.domain ? ' is-active' : '') +
            '" data-domain="" aria-pressed="' + (!state.domain ? 'true' : 'false') + '">All categories <span>' +
            base.length.toLocaleString() + '</span></button>'
        ];
        CATEGORY_ORDER.forEach(category => {
            const count = base.filter(tool => getToolCategories(tool).includes(category.id)).length;
            const active = state.domain === category.id;
            buttons.push('<button type="button" class="catalogue-chip' + (active ? ' is-active' : '') +
                '" data-domain="' + escapeAttribute(category.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
                escapeHtml(category.label) + ' <span>' + count.toLocaleString() + '</span></button>');
        });
        container.innerHTML = buttons.join("");
    }

    function populateAccessFilters() {
        const container = $("#access-filters");
        if (!container) return;
        const scoped = getViewTools().filter(tool => !state.domain || getToolCategories(tool).includes(state.domain));
        const filters = [
            { id: "", label: "Any access", count: scoped.length },
            { id: "open-source", label: "Open source", count: scoped.filter(isOpenSource).length },
            { id: "free", label: "Free", count: scoped.filter(isFree).length },
            { id: "free-web", label: "Free web", count: scoped.filter(isFreeWeb).length }
        ];
        container.innerHTML = filters.map(item => {
            const active = state.access === item.id;
            return '<button type="button" class="catalogue-chip' + (active ? ' is-active' : '') +
                '" data-access="' + escapeAttribute(item.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
                escapeHtml(item.label) + ' <span>' + item.count.toLocaleString() + '</span></button>';
        }).join("");
    }


    function populateCuratedSubcategoryFilters(categoryId) {
        const config = CURATED_CATEGORY_SUBCATEGORIES[categoryId];
        if (!config) return;
        const section = $(config.section);
        const container = $(config.container);
        if (!section || !container) return;
        const visible = state.domain === categoryId;
        section.hidden = !visible;
        if (!visible) return;

        const scoped = getViewTools()
            .filter(tool => getToolCategories(tool).includes(categoryId))
            .filter(tool => matchesAccess(tool, state.access));
        const filters = [
            { id: "", label: "All subcategories", count: scoped.length },
            ...config.items.map(([id, label]) => ({
                id,
                label,
                count: scoped.filter(tool => tool[config.field] === id).length
            }))
        ];
        container.innerHTML = filters.map(item => {
            const active = state.subcategory === item.id;
            return '<button type="button" class="catalogue-chip' + (active ? ' is-active' : '') +
                '" data-subcategory="' + escapeAttribute(item.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
                escapeHtml(item.label) + ' <span>' + item.count.toLocaleString() + '</span></button>';
        }).join("");
    }

    function populateStructureSubcategoryFilters() {
        const section = $("#structure-subcategory-section");
        const container = $("#structure-subcategory-filters");
        if (!section || !container) return;

        const visible = state.domain === "structure-based";
        section.hidden = !visible;
        if (!visible) return;

        const scoped = getViewTools()
            .filter(tool => getToolCategories(tool).includes("structure-based"))
            .filter(tool => !isResourceInCurrentView(tool))
            .filter(tool => matchesAccess(tool, state.access));

        const filters = [
            { id: "", label: "All subcategories", count: scoped.length },
            ...STRUCTURE_SUBCATEGORIES.map(item => ({
                id: item.id,
                label: item.label,
                count: scoped.filter(tool => tool.structure_subcategory === item.id).length
            }))
        ];

        container.innerHTML = filters.map(item => {
            const active = state.subcategory === item.id;
            return '<button type="button" class="catalogue-chip' + (active ? ' is-active' : '') +
                '" data-subcategory="' + escapeAttribute(item.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
                escapeHtml(item.label) + ' <span>' + item.count.toLocaleString() + '</span></button>';
        }).join("");
    }

    function populateMolecularDynamicsSubcategoryFilters() {
        const section = $("#molecular-dynamics-subcategory-section");
        const container = $("#molecular-dynamics-subcategory-filters");
        if (!section || !container) return;

        const visible = state.domain === "molecular-dynamics";
        section.hidden = !visible;
        if (!visible) return;

        const scoped = getViewTools()
            .filter(tool => getToolCategories(tool).includes("molecular-dynamics"))
            .filter(tool => !isResourceInCurrentView(tool))
            .filter(tool => matchesAccess(tool, state.access));

        const filters = [
            { id: "", label: "All subcategories", count: scoped.length },
            ...MOLECULAR_DYNAMICS_SUBCATEGORIES.map(item => ({
                id: item.id,
                label: item.label,
                count: scoped.filter(tool => tool.molecular_dynamics_subcategory === item.id).length
            }))
        ];

        container.innerHTML = filters.map(item => {
            const active = state.subcategory === item.id;
            return '<button type="button" class="catalogue-chip' + (active ? ' is-active' : '') +
                '" data-subcategory="' + escapeAttribute(item.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
                escapeHtml(item.label) + ' <span>' + item.count.toLocaleString() + '</span></button>';
        }).join("");
    }

    function populateCheminformaticsSubcategoryFilters() {
        const section = $("#cheminformatics-subcategory-section");
        const container = $("#cheminformatics-subcategory-filters");
        if (!section || !container) return;

        const visible = state.domain === "cheminformatics";
        section.hidden = !visible;
        if (!visible) return;

        const scoped = getViewTools()
            .filter(tool => getToolCategories(tool).includes("cheminformatics"))
            .filter(tool => !isResourceInCurrentView(tool))
            .filter(tool => matchesAccess(tool, state.access));

        const filters = [
            { id: "", label: "All subcategories", count: scoped.length },
            ...CHEMINFORMATICS_SUBCATEGORIES.map(item => ({
                id: item.id,
                label: item.label,
                count: scoped.filter(tool => tool.cheminformatics_subcategory === item.id).length
            }))
        ];

        container.innerHTML = filters.map(item => {
            const active = state.subcategory === item.id;
            return '<button type="button" class="catalogue-chip' + (active ? ' is-active' : '') +
                '" data-subcategory="' + escapeAttribute(item.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
                escapeHtml(item.label) + ' <span>' + item.count.toLocaleString() + '</span></button>';
        }).join("");
    }

    function populateDeNovoDesignSubcategoryFilters() {
        const section = $("#de-novo-design-subcategory-section");
        const container = $("#de-novo-design-subcategory-filters");
        if (!section || !container) return;

        const visible = state.domain === "de-novo-design";
        section.hidden = !visible;
        if (!visible) return;

        const scoped = getViewTools()
            .filter(tool => getToolCategories(tool).includes("de-novo-design"))
            .filter(tool => !isResourceInCurrentView(tool))
            .filter(tool => matchesAccess(tool, state.access));

        const filters = [
            { id: "", label: "All subcategories", count: scoped.length },
            ...DE_NOVO_DESIGN_SUBCATEGORIES.map(item => ({
                id: item.id,
                label: item.label,
                count: scoped.filter(tool => tool.de_novo_design_subcategory === item.id).length
            }))
        ];

        container.innerHTML = filters.map(item => {
            const active = state.subcategory === item.id;
            return '<button type="button" class="catalogue-chip' + (active ? ' is-active' : '') +
                '" data-subcategory="' + escapeAttribute(item.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
                escapeHtml(item.label) + ' <span>' + item.count.toLocaleString() + '</span></button>';
        }).join("");
    }

    function populateLigandBasedQsarSubcategoryFilters() {
        const section = $("#ligand-based-qsar-subcategory-section");
        const container = $("#ligand-based-qsar-subcategory-filters");
        if (!section || !container) return;

        const visible = state.domain === "ligand-based-qsar";
        section.hidden = !visible;
        if (!visible) return;

        const scoped = getViewTools()
            .filter(tool => getToolCategories(tool).includes("ligand-based-qsar"))
            .filter(tool => !isResourceInCurrentView(tool))
            .filter(tool => matchesAccess(tool, state.access));

        const filters = [
            { id: "", label: "All subcategories", count: scoped.length },
            ...LIGAND_BASED_QSAR_SUBCATEGORIES.map(item => ({
                id: item.id,
                label: item.label,
                count: scoped.filter(tool => tool.ligand_based_qsar_subcategory === item.id).length
            }))
        ];

        container.innerHTML = filters.map(item => {
            const active = state.subcategory === item.id;
            return '<button type="button" class="catalogue-chip' + (active ? ' is-active' : '') +
                '" data-subcategory="' + escapeAttribute(item.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
                escapeHtml(item.label) + ' <span>' + item.count.toLocaleString() + '</span></button>';
        }).join("");
    }

    function populateAdmetPredictionSubcategoryFilters() {
        const section = $("#admet-prediction-subcategory-section");
        const container = $("#admet-prediction-subcategory-filters");
        if (!section || !container) return;

        const visible = state.domain === "admet-prediction";
        section.hidden = !visible;
        if (!visible) return;

        const scoped = getViewTools()
            .filter(tool => getToolCategories(tool).includes("admet-prediction"))
            .filter(tool => !isResourceInCurrentView(tool))
            .filter(tool => matchesAccess(tool, state.access));

        const filters = [
            { id: "", label: "All subcategories", count: scoped.length },
            ...ADMET_PREDICTION_SUBCATEGORIES.map(item => ({
                id: item.id,
                label: item.label,
                count: scoped.filter(tool => tool.admet_prediction_subcategory === item.id).length
            }))
        ];

        container.innerHTML = filters.map(item => {
            const active = state.subcategory === item.id;
            return '<button type="button" class="catalogue-chip' + (active ? ' is-active' : '') +
                '" data-subcategory="' + escapeAttribute(item.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
                escapeHtml(item.label) + ' <span>' + item.count.toLocaleString() + '</span></button>';
        }).join("");
    }

    function populateRetrosynthesisSubcategoryFilters() {
        const section = $("#retrosynthesis-subcategory-section");
        const container = $("#retrosynthesis-subcategory-filters");
        if (!section || !container) return;

        const visible = state.domain === "retrosynthesis";
        section.hidden = !visible;
        if (!visible) return;

        const scoped = getViewTools()
            .filter(tool => getToolCategories(tool).includes("retrosynthesis"))
            .filter(tool => !isResourceInCurrentView(tool))
            .filter(tool => matchesAccess(tool, state.access));

        const filters = [
            { id: "", label: "All subcategories", count: scoped.length },
            ...RETROSYNTHESIS_SUBCATEGORIES.map(item => ({
                id: item.id,
                label: item.label,
                count: scoped.filter(tool => tool.retrosynthesis_subcategory === item.id).length
            }))
        ];

        container.innerHTML = filters.map(item => {
            const active = state.subcategory === item.id;
            return '<button type="button" class="catalogue-chip' + (active ? ' is-active' : '') +
                '" data-subcategory="' + escapeAttribute(item.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
                escapeHtml(item.label) + ' <span>' + item.count.toLocaleString() + '</span></button>';
        }).join("");
    }

    function populateNomenclatureFormatConversionSubcategoryFilters() {
        const section = $("#nomenclature-format-conversion-subcategory-section");
        const container = $("#nomenclature-format-conversion-subcategory-filters");
        if (!section || !container) return;

        const visible = state.domain === "nomenclature-format-conversion";
        section.hidden = !visible;
        if (!visible) return;

        const scoped = getViewTools()
            .filter(tool => getToolCategories(tool).includes("nomenclature-format-conversion"))
            .filter(tool => !isResourceInCurrentView(tool))
            .filter(tool => matchesAccess(tool, state.access));

        const filters = [
            { id: "", label: "All subcategories", count: scoped.length },
            ...NOMENCLATURE_FORMAT_CONVERSION_SUBCATEGORIES.map(item => ({
                id: item.id,
                label: item.label,
                count: scoped.filter(tool => tool.nomenclature_format_conversion_subcategory === item.id).length
            }))
        ];

        container.innerHTML = filters.map(item => {
            const active = state.subcategory === item.id;
            return '<button type="button" class="catalogue-chip' + (active ? ' is-active' : '') +
                '" data-subcategory="' + escapeAttribute(item.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
                escapeHtml(item.label) + ' <span>' + item.count.toLocaleString() + '</span></button>';
        }).join("");
    }

    function populateLibrariesDatasetsSubcategoryFilters() {
        const section = $("#libraries-datasets-subcategory-section");
        const container = $("#libraries-datasets-subcategory-filters");
        if (!section || !container) return;

        const visible = state.domain === "libraries-datasets";
        section.hidden = !visible;
        if (!visible) return;

        const scoped = getViewTools()
            .filter(tool => getToolCategories(tool).includes("libraries-datasets"))
            .filter(isResourceInCurrentView)
            .filter(tool => matchesAccess(tool, state.access));

        const filters = [
            { id: "", label: "All libraries and datasets", count: scoped.length },
            ...LIBRARIES_DATASETS_SUBCATEGORIES.map(item => ({
                id: item.id,
                label: item.label,
                count: scoped.filter(tool => tool.libraries_datasets_subcategory === item.id).length
            }))
        ];

        container.innerHTML = filters.map(item => {
            const active = state.subcategory === item.id;
            return '<button type="button" class="catalogue-chip' + (active ? ' is-active' : '') +
                '" data-subcategory="' + escapeAttribute(item.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
                escapeHtml(item.label) + ' <span>' + item.count.toLocaleString() + '</span></button>';
        }).join("");
    }

    function populateOrganizationSubcategoryFilters() {
        const section = $("#organization-subcategory-section");
        const container = $("#organization-subcategory-filters");
        if (!section || !container) return;

        const visible = state.domain === "organization";
        section.hidden = !visible;
        if (!visible) return;

        const scoped = getViewTools()
            .filter(tool => getToolCategories(tool).includes("organization"))
            .filter(tool => matchesAccess(tool, state.access));

        const filters = [
            { id: "", label: "All organization tools", count: scoped.length },
            ...ORGANIZATION_SUBCATEGORIES.map(item => ({
                id: item.id,
                label: item.label,
                count: scoped.filter(tool => tool.organization_subcategory === item.id).length
            }))
        ];

        container.innerHTML = filters.map(item => {
            const active = state.subcategory === item.id;
            return '<button type="button" class="catalogue-chip' + (active ? ' is-active' : '') +
                '" data-subcategory="' + escapeAttribute(item.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
                escapeHtml(item.label) + ' <span>' + item.count.toLocaleString() + '</span></button>';
        }).join("");
    }

    function getDisplayResourceType(tool) {
        return isResource(tool) ? resourceTypeName(tool) : "Tool";
    }

    function createCard(tool) {
        const detailUrl = "tool.html?id=" + encodeURIComponent(String(tool.id || ""));
        const domainId = state.domain || primaryCategory(tool);
        const category = CATEGORY_BY_ID.get(domainId);
        const categoryTag = category
            ? '<span class="catalogue-card-chip catalogue-card-category">' + escapeHtml(category.label) + '</span>'
            : "";
        const outboundUrl = getCardOutboundUrl(tool);
        const statuses = getStatusBadges(tool).map(item => {
            const classes = 'catalogue-card-chip catalogue-card-status status-' + item.type;
            if (!outboundUrl) return '<span class="' + classes + '">' + escapeHtml(item.label) + '</span>';
            const destinationLabel = firstValidUrl(tool.website) ? "official website" : "source repository";
            return '<a class="' + classes + ' catalogue-card-status-link" href="' + escapeAttribute(outboundUrl) +
                '" target="_blank" rel="noopener noreferrer" title="Open ' + destinationLabel +
                '" aria-label="Open ' + destinationLabel + ' for ' + escapeAttribute(tool.name || "this entry") + '">' +
                escapeHtml(item.label) + '</a>';
        }).join("");
        const ownStatus = tool.chemisfree_status === "chemisfree-project"
            ? '<span class="catalogue-card-project">ChemIsFree</span>' : "";

        return '<article class="catalogue-tool-card">' +
            '<a class="catalogue-card-hitarea" href="' + escapeAttribute(detailUrl) +
                '" aria-label="View details for ' + escapeAttribute(tool.name || "Unnamed tool") + '"></a>' +
            '<div class="catalogue-card-topline"><span class="catalogue-card-type">' + escapeHtml(getDisplayResourceType(tool)) + '</span>' +
                ownStatus + '</div>' +
            '<h3><a href="' + escapeAttribute(detailUrl) + '">' + escapeHtml(tool.name || "Unnamed tool") + '</a></h3>' +
            '<p class="catalogue-card-description">' + escapeHtml(tool.description || "No description available.") + '</p>' +
            '<div class="catalogue-card-footer"><div class="catalogue-card-tags">' + categoryTag + statuses + '</div>' +
            '<span class="catalogue-card-arrow" aria-hidden="true">↗</span></div>' +
            '</article>';
    }

    function renderCardSection(title, note, tools) {
        if (!tools.length) return "";
        return '<section class="catalogue-card-section"><div class="catalogue-card-section-heading"><h3>' + escapeHtml(title) +
            '</h3><span>' + tools.length.toLocaleString() + ' shown</span></div>' +
            (note ? '<p class="catalogue-card-section-note">' + escapeHtml(note) + '</p>' : '') +
            '<div class="catalogue-card-grid">' + tools.map(createCard).join("") + '</div></section>';
    }

    function renderCards() {
        const grid = $("#catalogue-grid");
        const noResults = $("#no-results");
        if (!grid) return;
        const filtered = getScopedTools();
        const applications = filtered.filter(tool => !isResourceInCurrentView(tool));
        const resources = filtered.filter(isResourceInCurrentView);
        const resourceSectionTitle = state.domain === "organization"
            ? "Supporting resources" : "Libraries & datasets";
        const resourceSectionDescription = state.domain === "organization"
            ? "Research repositories and supporting data-management resources"
            : "Libraries, databases, reference collections, and supporting resources";
        grid.innerHTML =
            renderCardSection("Tools", "Applications and end-user software", applications) +
            renderCardSection(resourceSectionTitle, resourceSectionDescription, resources);
        const count = $("#result-count");
        if (count) count.textContent = filtered.length.toLocaleString() + (filtered.length === 1 ? " entry shown" : " entries shown");
        if (noResults) noResults.hidden = filtered.length !== 0;
        const summary = $("#active-filter-summary");
        if (summary) {
            const parts = [state.view === "featured" ? "FEATURED SELECTION" : "ALL LISTED TOOLS"];
            if (state.domain) parts.push(CATEGORY_BY_ID.get(state.domain)?.label.toUpperCase() || "");
            if (state.subcategory) {
                const subcategory = CURATED_SUBCATEGORY_BY_ID.get(state.subcategory) ||
                    STRUCTURE_SUBCATEGORY_BY_ID.get(state.subcategory) ||
                    MOLECULAR_DYNAMICS_SUBCATEGORY_BY_ID.get(state.subcategory) ||
                    CHEMINFORMATICS_SUBCATEGORY_BY_ID.get(state.subcategory) ||
                    DE_NOVO_DESIGN_SUBCATEGORY_BY_ID.get(state.subcategory) ||
                    LIGAND_BASED_QSAR_SUBCATEGORY_BY_ID.get(state.subcategory) ||
                    ADMET_PREDICTION_SUBCATEGORY_BY_ID.get(state.subcategory) ||
                    RETROSYNTHESIS_SUBCATEGORY_BY_ID.get(state.subcategory) ||
                    NOMENCLATURE_FORMAT_CONVERSION_SUBCATEGORY_BY_ID.get(state.subcategory) ||
                    LIBRARIES_DATASETS_SUBCATEGORY_BY_ID.get(state.subcategory) ||
                    ORGANIZATION_SUBCATEGORY_BY_ID.get(state.subcategory);
                parts.push(subcategory?.label.toUpperCase() || "");
            }
            if (state.access) parts.push(state.access.replace("-", " ").toUpperCase());
            if (state.search) parts.push("SEARCH: " + state.search.toUpperCase());
            if (state.task) parts.push("TASK: " + state.task.replace(/-/g, " ").toUpperCase());
            summary.textContent = parts.filter(Boolean).join(" · ");
        }
    }

    function renderAll() {
        populateViewControls();
        populateCategoryFilters();
        populateAccessFilters();
        Object.keys(CURATED_CATEGORY_SUBCATEGORIES).forEach(populateCuratedSubcategoryFilters);
        populateStructureSubcategoryFilters();
        populateMolecularDynamicsSubcategoryFilters();
        populateCheminformaticsSubcategoryFilters();
        populateDeNovoDesignSubcategoryFilters();
        populateLigandBasedQsarSubcategoryFilters();
        populateAdmetPredictionSubcategoryFilters();
        populateRetrosynthesisSubcategoryFilters();
        populateNomenclatureFormatConversionSubcategoryFilters();
        populateLibrariesDatasetsSubcategoryFilters();
        populateOrganizationSubcategoryFilters();
        renderCards();
        updateUrlState();
    }

    function bindEvents() {
        $("#search")?.addEventListener("input", () => {
            state.search = $("#search").value.trim();
            renderAll();
        });
        $("#catalogue-view-controls")?.addEventListener("click", event => {
            const button = event.target.closest("[data-view]");
            if (!button) return;
            const view = button.getAttribute("data-view");
            if (view !== "featured" && view !== "all") return;
            state.view = view;
            renderAll();
        });
        $("#category-filters")?.addEventListener("click", event => {
            const button = event.target.closest("[data-domain]");
            if (!button) return;
            const nextDomain = button.getAttribute("data-domain") || "";
            if (nextDomain !== state.domain) state.subcategory = "";
            state.domain = nextDomain;
            renderAll();
        });
        $("#access-filters")?.addEventListener("click", event => {
            const button = event.target.closest("[data-access]");
            if (!button) return;
            state.access = button.getAttribute("data-access") || "";
            renderAll();
        });
        Object.values(CURATED_CATEGORY_SUBCATEGORIES).forEach(config => {
            $(config.container)?.addEventListener("click", event => {
                const button = event.target.closest("[data-subcategory]");
                if (!button) return;
                state.subcategory = button.getAttribute("data-subcategory") || "";
                renderAll();
            });
        });
        $("#structure-subcategory-filters")?.addEventListener("click", event => {
            const button = event.target.closest("[data-subcategory]");
            if (!button) return;
            state.subcategory = button.getAttribute("data-subcategory") || "";
            renderAll();
        });
        $("#molecular-dynamics-subcategory-filters")?.addEventListener("click", event => {
            const button = event.target.closest("[data-subcategory]");
            if (!button) return;
            state.subcategory = button.getAttribute("data-subcategory") || "";
            renderAll();
        });
        $("#cheminformatics-subcategory-filters")?.addEventListener("click", event => {
            const button = event.target.closest("[data-subcategory]");
            if (!button) return;
            state.subcategory = button.getAttribute("data-subcategory") || "";
            renderAll();
        });
        $("#de-novo-design-subcategory-filters")?.addEventListener("click", event => {
            const button = event.target.closest("[data-subcategory]");
            if (!button) return;
            state.subcategory = button.getAttribute("data-subcategory") || "";
            renderAll();
        });
        $("#ligand-based-qsar-subcategory-filters")?.addEventListener("click", event => {
            const button = event.target.closest("[data-subcategory]");
            if (!button) return;
            state.subcategory = button.getAttribute("data-subcategory") || "";
            renderAll();
        });
        $("#admet-prediction-subcategory-filters")?.addEventListener("click", event => {
            const button = event.target.closest("[data-subcategory]");
            if (!button) return;
            state.subcategory = button.getAttribute("data-subcategory") || "";
            renderAll();
        });
        $("#retrosynthesis-subcategory-filters")?.addEventListener("click", event => {
            const button = event.target.closest("[data-subcategory]");
            if (!button) return;
            state.subcategory = button.getAttribute("data-subcategory") || "";
            renderAll();
        });
        $("#nomenclature-format-conversion-subcategory-filters")?.addEventListener("click", event => {
            const button = event.target.closest("[data-subcategory]");
            if (!button) return;
            state.subcategory = button.getAttribute("data-subcategory") || "";
            renderAll();
        });
        $("#libraries-datasets-subcategory-filters")?.addEventListener("click", event => {
            const button = event.target.closest("[data-subcategory]");
            if (!button) return;
            state.subcategory = button.getAttribute("data-subcategory") || "";
            renderAll();
        });
        $("#organization-subcategory-filters")?.addEventListener("click", event => {
            const button = event.target.closest("[data-subcategory]");
            if (!button) return;
            state.subcategory = button.getAttribute("data-subcategory") || "";
            renderAll();
        });
        const reset = () => {
            state.domain = "";
            state.subcategory = "";
            state.access = "";
            state.search = "";
            state.task = "";
            state.view = "featured";
            const search = $("#search");
            if (search) search.value = "";
            renderAll();
        };
        $("#clear-filters")?.addEventListener("click", reset);
        $("#clear-filters-empty")?.addEventListener("click", reset);
        window.addEventListener("popstate", () => {
            readUrlState();
            renderAll();
        });
    }

    function readUrlState() {
        const params = new URLSearchParams(window.location.search);
        state.domain = normalizeCategory(params.get("domain") || params.get("area") || "");
        // A direct category link opens its complete curated category by default.
        // Users can still switch to the shorter featured selection explicitly.
        state.view = params.get("view") || (state.domain ? "all" : "featured");
        if (!["featured", "all"].includes(state.view)) state.view = "featured";
        state.subcategory = params.get("subcategory") || "";
        const validCuratedSubcategory =
            Boolean(CURATED_CATEGORY_SUBCATEGORIES[state.domain] &&
                CURATED_CATEGORY_SUBCATEGORIES[state.domain].items.some(([id]) => id === state.subcategory));
        const validStructureSubcategory =
            state.domain === "structure-based" && STRUCTURE_SUBCATEGORY_BY_ID.has(state.subcategory);
        const validMolecularDynamicsSubcategory =
            state.domain === "molecular-dynamics" && MOLECULAR_DYNAMICS_SUBCATEGORY_BY_ID.has(state.subcategory);
        const validCheminformaticsSubcategory =
            state.domain === "cheminformatics" && CHEMINFORMATICS_SUBCATEGORY_BY_ID.has(state.subcategory);
        const validDeNovoDesignSubcategory =
            state.domain === "de-novo-design" && DE_NOVO_DESIGN_SUBCATEGORY_BY_ID.has(state.subcategory);
        const validLigandBasedQsarSubcategory =
            state.domain === "ligand-based-qsar" && LIGAND_BASED_QSAR_SUBCATEGORY_BY_ID.has(state.subcategory);
        const validAdmetPredictionSubcategory =
            state.domain === "admet-prediction" && ADMET_PREDICTION_SUBCATEGORY_BY_ID.has(state.subcategory);
        const validRetrosynthesisSubcategory =
            state.domain === "retrosynthesis" && RETROSYNTHESIS_SUBCATEGORY_BY_ID.has(state.subcategory);
        const validNomenclatureFormatConversionSubcategory =
            state.domain === "nomenclature-format-conversion" && NOMENCLATURE_FORMAT_CONVERSION_SUBCATEGORY_BY_ID.has(state.subcategory);
        const validLibrariesDatasetsSubcategory =
            state.domain === "libraries-datasets" && LIBRARIES_DATASETS_SUBCATEGORY_BY_ID.has(state.subcategory);
        const validOrganizationSubcategory =
            state.domain === "organization" && ORGANIZATION_SUBCATEGORY_BY_ID.has(state.subcategory);
        if (!validCuratedSubcategory && !validStructureSubcategory && !validMolecularDynamicsSubcategory &&
            !validCheminformaticsSubcategory && !validDeNovoDesignSubcategory &&
            !validLigandBasedQsarSubcategory && !validAdmetPredictionSubcategory &&
            !validRetrosynthesisSubcategory && !validNomenclatureFormatConversionSubcategory &&
            !validLibrariesDatasetsSubcategory && !validOrganizationSubcategory) {
            state.subcategory = "";
        }
        state.access = params.get("access") || "";
        state.search = params.get("search") || "";
        state.task = params.get("task") || "";
        const search = $("#search");
        if (search) search.value = state.search;
        if (state.access && !["open-source", "free", "free-web"].includes(state.access)) state.access = "";
    }

    function updateUrlState() {
        const params = new URLSearchParams();
        if (state.domain) params.set("domain", state.domain);
        if (state.view !== "featured") params.set("view", state.view);
        if (state.subcategory) params.set("subcategory", state.subcategory);
        if (state.access) params.set("access", state.access);
        if (state.search) params.set("search", state.search);
        if (state.task) params.set("task", state.task);
        const query = params.toString();
        window.history.replaceState({}, "", query ? window.location.pathname + "?" + query : window.location.pathname);
    }

    function escapeHtml(value) {
        return String(value === undefined || value === null ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function escapeAttribute(value) {
        return escapeHtml(value).split(String.fromCharCode(96)).join("&#096;");
    }

    document.addEventListener("DOMContentLoaded", loadCatalogue);
})();