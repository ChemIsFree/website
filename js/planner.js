(function () {
  "use strict";

  const form = document.getElementById("workflow-form");
  const results = document.getElementById("workflow-results");
  const feedback = document.getElementById("workflow-intake-feedback");
  const status = document.getElementById("workflow-selection-status");
  const targetInput = document.getElementById("planner-target");
  const data = window.CHEMISFREE_WORKFLOW_DATA;
  const engine = window.ChemIsFreeWorkflowEngine;
  let cataloguePromise = null;
  let selectedChemblTarget = null;
  let chemblDownloadBusy = false;
  let currentWorkflow = null;

  const codeExamples = {
    "pocket-analysis": {
      title: "Local command-line starting point",
      note: "Run from a directory containing a prepared receptor_clean.pdb. Check the current P2Rank CLI syntax in its documentation before using it; pocket scores from the two programs are not directly comparable.",
      code: "# Geometric pocket detection\nfpocket -f receptor_clean.pdb\n\n# P2Rank pocket prediction (after installation)\nprank predict -f receptor_clean.pdb\n\n# Inspect the pocket coordinates/residue lists in PyMOL or ChimeraX.\n# Compare predicted residues with known ligands and biology."
    },
    docking: {
      title: "GNINA docking pilot",
      note: "Replace the box centre and dimensions with values measured for your receptor. The 22 Å cube is only an example. Prepare PDBQT/ligand inputs using the current Meeko documentation, validate with redocking, and keep the seed/log.",
      code: "# Example GNINA run; receptor_clean.pdb and ligand.sdf\n# must be chemically prepared and use a validated search box.\ngnina -r receptor_clean.pdb -l ligand.sdf \\\n  --center_x X --center_y Y --center_z Z \\\n  --size_x 22 --size_y 22 --size_z 22 \\\n  --exhaustiveness 16 --seed 42 \\\n  -o docking_poses.sdf --log docking.log\n\n# Keep the output pose file, log, receptor and exact command."
    },
    "interaction-analysis": {
      title: "ProLIF batch-analysis starting point",
      note: "This example assumes a prepared protein with verified chemistry and an SDF containing one selected pose per compound. Follow the current ProLIF tutorial for version-specific setup.",
      code: "# Install in an isolated Python environment\npython -m pip install prolif MDAnalysis rdkit\n\n# Core workflow outline\nimport MDAnalysis as mda\nimport prolif as plf\n\nu = mda.Universe(\"receptor_with_hydrogens.pdb\")\nprotein = plf.Molecule.from_mda(u.select_atoms(\"protein\"))\nposes = plf.sdf_supplier(\"selected_poses.sdf\")\nfp = plf.Fingerprint()\nfp.run_from_iterable(poses, protein)\nfp.to_dataframe(index_col=\"Pose\").to_csv(\"interaction_fingerprints.csv\")"
    },
    "chemical-conversion": {
      title: "Open Babel format conversion",
      note: "Use a small test file first. Inspect stereochemistry, formal charges and disconnected fragments after conversion.",
      code: "# SDF to SMILES (keeps title/record name where supported)\nobabel input.sdf -O output.smi\n\n# SMILES to SDF\nobabel input.smi -O output.sdf\n\n# Add explicit hydrogens only when the downstream method requires them\nobabel input.sdf -O output_with_hydrogens.sdf -h"
    },
    qsar: {
      title: "QSAR dataset contract",
      note: "Use one endpoint and a chemically meaningful split. This is a recommended data schema, not a complete model-training script.",
      code: "# Minimum tidy input columns\ncompound_id,canonical_smiles,endpoint_value,endpoint_unit,assay_id,target_id,source\n\n# Before training:\n# 1. resolve structures and duplicates\n# 2. define censored-value policy\n# 3. group by Bemis-Murcko scaffold for the holdout split\n# 4. fit a baseline before tuning\n# 5. report MAE/RMSE, R2, applicability domain and uncertainty"
    },
    "molecular-dynamics": {
      title: "GROMACS preparation outline",
      note: "Exact filenames and force-field options depend on the chosen protein/ligand parameterisation. Do not copy commands into production without checking the current GROMACS manual and force-field compatibility.",
      code: "# Topology generation after ligand/protein preparation\ngmx pdb2gmx -f complex_clean.pdb -o processed.gro -p topol.top\n\n# Define a periodic box (review box type and padding)\ngmx editconf -f processed.gro -o boxed.gro -c -d 1.0 -bt dodecahedron\n\n# Solvate using the water model compatible with your force field\ngmx solvate -cp boxed.gro -cs spc216.gro -o solvated.gro -p topol.top\n\n# Continue with ion addition, energy minimisation, NVT/NPT equilibration\n# and production only after reviewing the topology and parameter files."
    },
    "reagent-management": {
      title: "Recommended inventory fields",
      note: "Keep one stable internal ID per reagent. Verify custom-column import/export before making this your authoritative stock ledger.",
      code: "internal_id,reagent_name,CAS,SMILES,supplier,catalogue_number,lot_batch,amount,unit,storage_location,expiry_retest_date,sds_reference\n\n# Keep the original spreadsheet as a dated backup.\n# Export CataList structure data to XLSX/SDF/SMILES for downstream use."
    },
    "workflow-automation": {
      title: "Reproducibility manifest",
      note: "Keep secrets and confidential chemistry out of public repositories. Pin software/container versions rather than relying on latest tags.",
      code: "workflow_name,workflow_version,run_id,input_file,input_sha256,tool,tool_version,container,parameters,random_seed,output_file,output_sha256,run_date\n\n# Store logs, configuration files and a README next to the outputs.\n# Test the pipeline against a small known example before scaling."
    }
  };

  function escapeHtml(value) {
    return String(value === undefined || value === null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }

  function asArray(value) {
    if (Array.isArray(value)) return value.filter(Boolean);
    return value ? [value] : [];
  }

  function safeUrl(value) {
    const candidate = asArray(value)[0];
    if (!candidate) return "";
    try {
      const parsed = new URL(String(candidate));
      return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "";
    } catch (error) {
      return "";
    }
  }

  function externalLink(label, url) {
    const safe = safeUrl(url);
    return safe ? '<a href="' + escapeHtml(safe) + '" target="_blank" rel="noopener noreferrer">' +
      escapeHtml(label) + ' ↗</a>' : "";
  }

  async function loadCatalogue() {
    if (!cataloguePromise) {
      cataloguePromise = Promise.all([
        fetch("data/tools.json", { cache: "no-cache" }),
        fetch("data/featured_tools.json", { cache: "no-cache" })
      ]).then(async function (responses) {
        if (!responses[0].ok || !responses[1].ok) {
          throw new Error("Catalogue metadata could not be loaded.");
        }
        const payloads = await Promise.all(responses.map(function (response) { return response.json(); }));
        return { tools: payloads[0], featured: payloads[1] };
      });
    }
    return cataloguePromise;
  }

  function selectedObjectives() {
    return Array.from(form.querySelectorAll('input[name="objective"]:checked'))
      .map(function (input) { return input.value; });
  }

  function selectedAssets() {
    return Array.from(form.querySelectorAll('input[name="asset"]:checked'))
      .map(function (input) { return input.value; });
  }

  function selectedRadio(name) {
    const selected = form.querySelector('input[name="' + name + '"]:checked');
    return selected ? selected.value : "";
  }

  function updateSelectionStatus() {
    const count = selectedObjectives().length;
    status.textContent = count
      ? count + " objective" + (count === 1 ? "" : "s") + " selected · " + selectedAssets().length + " existing asset" + (selectedAssets().length === 1 ? "" : "s")
      : "No objectives selected yet.";
    if (!feedback.hidden) {
      feedback.hidden = true;
      feedback.textContent = "";
    }
  }

  function contextMessage(task, assets, approach) {
    switch (task.id) {
      case "bioactivity-data":
        return assets.has("activity")
          ? "You marked that bioactivity data already exists. Start with the import, quality-control and endpoint-curation steps; acquire additional records only where the dataset has a justified gap."
          : "No activity dataset was marked as available. Begin with the target-linked acquisition route below and preserve the original measurements and assay provenance.";
      case "compound-sourcing":
        return assets.has("compounds")
          ? "You already have compound structures. Use this stage to standardise, de-duplicate, verify identifiers and assemble the exact subset needed by downstream tools."
          : "No compound structures were marked as available. Acquire a traceable set from the sources below before downstream modelling.";
      case "protein-structure":
        return assets.has("protein")
          ? "A structure/model is already available. Validate its chain, construct, missing residues, cofactors, biological assembly and source before downloading another."
          : "No protein structure was marked as available. Start with experimental structures, then use predicted models only where the experimental coverage is insufficient.";
      case "pocket-analysis":
        return assets.has("pocket")
          ? "A pocket definition is already available. Re-check residue numbering, coordinate frame and alignment to the selected receptor before using it."
          : "No pocket definition was marked as available. Use at least two complementary methods and inspect the predicted residues in the protein context.";
      case "docking":
        return assets.has("complex")
          ? "A ligand-bound complex/pose is available. Use it to validate receptor preparation and define the docking box; redock the native ligand before screening."
          : "No complex/pose was marked as available. Build and validate the receptor/ligand inputs before running a small pilot.";
      case "interaction-analysis":
        return assets.has("complex")
          ? "Use the supplied complex/poses as the starting point. Verify which chain and ligand residue should be analysed."
          : "The plan adds docking first so that an interaction analysis has a ligand-bound structure to inspect.";
      case "molecular-dynamics":
        return assets.has("complex")
          ? "Use the existing complex as the starting point, but first verify chemical completeness and parameter compatibility."
          : "The plan adds a docking/complex preparation stage first. MD should only begin after the complex and force-field model are reviewed.";
      case "qsar":
        return assets.has("activity")
          ? "Your existing activity data can be used after endpoint-specific curation and leakage checks."
          : "The plan adds target-linked activity acquisition first because QSAR needs measured response values, not docking scores.";
      case "molecular-design":
        return approach === "ligand-based"
          ? "The selected ligand-based approach prioritises known chemistry, matched analogues and scaffold-aware generation."
          : "The selected structure-based/mixed approach adds protein and pocket preparation unless you marked those inputs as available.";
      case "nmr-analysis":
        return assets.has("nmr-data")
          ? "You already have NMR data. Preserve the raw acquisitions and use copies for processing and fitting."
          : "No NMR files were marked as available. Confirm instrument format and experiment type before choosing a processor or fitting model.";
      default:
        return "";
    }
  }

  function installationGuidance(tool) {
    const methods = asArray(tool.installation).map(function (value) { return String(value).toLowerCase(); });
    const interfaces = asArray(tool.interface).map(function (value) { return String(value).toLowerCase(); });
    const catalogueType = String(tool.catalogue || "").toLowerCase();
    if (interfaces.includes("web") || methods.includes("web")) {
      if (catalogueType === "resource") return "Open the online database/resource. No desktop installation is required.";
      return methods.some(function (method) { return method !== "web"; })
        ? "Browser access is available; local installation is optional where the project supports it."
        : "Browser-based service: open the official site. No local installation is required.";
    }
    if (catalogueType === "resource") return "Reference library/resource. Download data or install its package only as described by the provider.";
    if (!methods.length) return "Installation method is not specified in the catalogue. Open the official repository/documentation and follow the current setup guide.";
    const labels = methods.map(function (method) {
      return ({ binary: "binary / installer", conda: "Conda", pip: "Python pip", source: "source build", docker: "Docker", notebook: "notebook" })[method] || method;
    });
    return "Catalogue installation routes: " + labels.join(" · ") + ". Follow the current official setup instructions for dependencies and platform support.";
  }

  function toolDownloadLine(tool) {
    const interfaces = asArray(tool.interface).map(function (value) { return String(value).toLowerCase(); });
    const methods = asArray(tool.installation).map(function (value) { return String(value).toLowerCase(); });
    if (String(tool.id) === "catalist") return "Download the Windows executable from the official v1.0.0 release below. The published release currently lists a Windows .exe only.";
    if (interfaces.includes("web") || methods.includes("web")) return "Open the official service link below and use its web interface; no local download is needed for the hosted workflow.";
    if (methods.includes("binary")) return "Open the official project page or Releases and download the asset matching your operating system.";
    if (methods.includes("conda") || methods.includes("pip")) return "Install using the listed package manager in a dedicated environment; use the official documentation for the exact package/version command.";
    if (methods.includes("docker")) return "Use the project's official Docker instructions and pin the image/version before running.";
    if (methods.includes("source")) return "Clone/download the official source repository and follow its current build instructions and dependency list.";
    return "Use the official project link below to access the tool and check its current installation/access requirements.";
  }

  function renderToolCard(tool, task, index) {
    const website = safeUrl(tool.website);
    const repository = safeUrl(tool.repository);
    const documentation = safeUrl(tool.documentation);
    const interfaces = asArray(tool.interface).join(" / ") || "Not classified";
    const access = asArray(tool.access).join(" · ") || (tool.source_available ? "Source available" : "");
    const typeLabel = String(tool.catalogue || "").toLowerCase() === "resource" ? "Resource / library" : "Application";
    const tutorial = window.CHEMISFREE_TUTORIAL_DATA &&
      Array.isArray(window.CHEMISFREE_TUTORIAL_DATA.tutorials)
      ? window.CHEMISFREE_TUTORIAL_DATA.tutorials.find(function (item) { return item.toolId === tool.id; })
      : null;
    let links = externalLink("Official site", website) + externalLink("Repository", repository) + externalLink("Documentation", documentation);
    if (!links) links = '<span class="workflow-tool-unavailable">No verified external link is recorded in the catalogue.</span>';
    if (tutorial) links += '<a href="tutorial.html?id=' + encodeURIComponent(tutorial.id) + '">Open tutorial ↗</a>';

    let catalist = "";
    if (task.id === "reagent-management" && tool.id === "catalist") {
      catalist = '<div class="workflow-catalist-download"><a href="https://github.com/DionysisKampasis/CataList/releases/download/v1.0.0/CataList.exe" target="_blank" rel="noopener noreferrer">Download CataList.exe ↗</a>' +
        '<a href="https://github.com/DionysisKampasis/CataList/releases/tag/v1.0.0" target="_blank" rel="noopener noreferrer">Release notes ↗</a>' +
        '<a href="https://github.com/DionysisKampasis/CataList/blob/master/README.md" target="_blank" rel="noopener noreferrer">Import / export guide ↗</a></div>';
    }

    return '<article class="workflow-tool-card' + (index === 0 ? " primary" : "") + '">' +
      '<div class="workflow-tool-header"><strong>' + escapeHtml(tool.name || tool.id) + '</strong><span class="workflow-tool-rank">' +
      (index === 0 ? "Preferred option" : "Alternative " + index) + '</span></div>' +
      '<p class="workflow-tool-description">' + escapeHtml(tool.description || "See the official project page for the tool overview.") + '</p>' +
      '<div class="workflow-tool-meta"><span>' + escapeHtml(typeLabel) + '</span><span>Interface: ' + escapeHtml(interfaces) + '</span>' +
      (access ? '<span>' + escapeHtml(access) + '</span>' : "") + '</div>' +
      '<div class="workflow-tool-actions">' + links + '</div>' +
      '<p class="workflow-tool-install">' + escapeHtml(installationGuidance(tool)) + '</p>' +
      '<span class="workflow-tool-download">' + escapeHtml(toolDownloadLine(tool)) + '</span>' + catalist +
      '<p class="workflow-tool-download"><a href="tool.html?id=' + encodeURIComponent(tool.id) + '">Open ChemIsFree tool profile ↗</a></p>' +
      '</article>';
  }

  function renderChemblFinder(target) {
    return '<section class="workflow-chembl-finder" aria-label="ChEMBL target finder">' +
      '<div class="workflow-chembl-finder-head"><div><strong>Optional: ChemIsFree ChEMBL target finder</strong>' +
      '<p>Search target records, compare organism/type/activity-record counts and download selected IC₅₀, Kᵢ and EC₅₀ observations.</p></div>' +
      '<button class="button button-secondary" type="button" id="chembl-target-search">Find target records</button></div>' +
      '<p class="workflow-chembl-status" id="chembl-finder-status" role="status" aria-live="polite">' +
      (target ? "Ready to search ChEMBL for " + escapeHtml(target) + ". Nothing is searched until you click the button." : "Enter a target name or gene symbol above, then select Find target records.") +
      '</p><div class="workflow-chembl-results" id="chembl-target-results"></div>' +
      '<div class="workflow-chembl-export" id="chembl-export-panel" hidden><p id="chembl-selected-target" class="workflow-chembl-status"></p>' +
      '<div class="workflow-chembl-endpoints"><label><input type="checkbox" name="chembl-endpoint" value="IC50" checked> IC₅₀</label>' +
      '<label><input type="checkbox" name="chembl-endpoint" value="Ki" checked> Kᵢ</label>' +
      '<label><input type="checkbox" name="chembl-endpoint" value="EC50" checked> EC₅₀</label></div>' +
      '<button class="button button-primary" type="button" id="download-chembl-activities">Download activity CSV</button>' +
      '<p class="workflow-chembl-status" id="chembl-download-status" role="status" aria-live="polite">The export preserves assay/source fields and repeated observations.</p>' +
      '</div></section>';
  }

  function contextNote(task, assets, approach) {
    const message = contextMessage(task, assets, approach);
    return message ? '<p class="workflow-context-note">' + escapeHtml(message) + '</p>' : "";
  }

  function renderCodeExample(task) {
    const example = codeExamples[task.id];
    if (!example) return "";
    return '<details class="workflow-code-card"><summary class="workflow-code-head">' +
      '<span>' + escapeHtml(example.title) + '</span></summary>' +
      '<div class="workflow-code-head"><span>COMMAND / DATA TEMPLATE</span><button type="button" class="workflow-copy-code" data-copy-code="' + escapeHtml(task.id) + '">Copy</button></div>' +
      '<pre><code id="workflow-code-' + escapeHtml(task.id) + '">' + escapeHtml(example.code) + '</code></pre>' +
      '<p class="workflow-code-note">' + escapeHtml(example.note) + '</p></details>';
  }

  function renderTask(task, tools, featured, preference, assets, approach) {
    const recommendations = engine.rankTools(task, tools, featured, preference);
    const stepNumber = String(task.step).padStart(2, "0");
    const statusMarkup = task.requested
      ? '<span class="workflow-step-status">Selected objective</span>'
      : '<span class="workflow-step-status auto">Added prerequisite</span>';
    const toolMarkup = recommendations.length
      ? recommendations.map(function (tool, index) { return renderToolCard(tool, task, index); }).join("")
      : '<p class="workflow-tool-unavailable">No currently featured catalogue record matched this workflow. The procedural guidance remains available.</p>';
    const steps = (task.steps || []).map(function (item) { return "<li>" + escapeHtml(item) + "</li>"; }).join("");
    const tips = (task.tips || []).map(function (item) { return "<li>" + escapeHtml(item) + "</li>"; }).join("");
    const outputs = (task.outputs || []).map(function (item) { return "<li>" + escapeHtml(item) + "</li>"; }).join("");

    return '<article class="workflow-step-card" data-task-id="' + escapeHtml(task.id) + '">' +
      '<header class="workflow-step-top"><span class="workflow-step-number">' + stepNumber + '</span><div>' +
      '<p class="workflow-step-group">' + escapeHtml(task.group || "Workflow") + '</p><h3 class="workflow-step-title">' + escapeHtml(task.title) + '</h3>' +
      '<p class="workflow-step-summary">' + escapeHtml(task.summary) + '</p></div>' + statusMarkup + '</header>' +
      (task.autoAdded ? '<p class="workflow-auto-reason">' + escapeHtml(task.reason) + '</p>' : "") +
      '<div class="workflow-step-body"><div class="workflow-step-main">' +
      '<h4 class="workflow-subheading">What to do</h4>' + contextNote(task, assets, approach) +
      '<p class="workflow-input-note"><strong>Input:</strong> ' + escapeHtml(task.inputs || "") + '</p>' +
      '<ol class="workflow-step-list">' + steps + '</ol>' +
      (task.id === "bioactivity-data" ? renderChemblFinder(targetInput.value.trim()) : "") +
      (renderCodeExample(task)) +
      '<h4 class="workflow-subheading">Practical tips / quality checks</h4><ul class="workflow-tip-list">' + tips + '</ul>' +
      '<h4 class="workflow-subheading">Expected outputs</h4><ul class="workflow-output-list">' + outputs + '</ul>' +
      '</div><aside class="workflow-step-aside"><h4 class="workflow-subheading">Recommended featured tools</h4>' +
      '<div class="workflow-tools">' + toolMarkup + '</div>' +
      '<p class="workflow-quick-start"><strong>Start here:</strong> ' + escapeHtml(task.quickStart || "") + '</p>' +
      '</aside></div></article>';
  }

  function renderPlan(plan, context, catalogue) {
    const requested = plan.filter(function (task) { return task.requested; }).length;
    const automatic = plan.length - requested;
    const assetLabels = data.assets.filter(function (asset) { return context.assets.includes(asset.id); })
      .map(function (asset) { return asset.label; });
    const target = context.target || "Not specified";
    const species = context.species || "Not specified";
    const preferenceLabel = ({ "gui-first": "GUI / web first", balanced: "Balanced", "code-first": "Code first" })[context.preference] || "Balanced";
    const approachLabel = ({ "ligand-based": "Ligand-based", "structure-based": "Structure-based", mixed: "Mixed" })[context.approach] || "Mixed";

    const tasksHtml = plan.map(function (task) {
      return renderTask(task, catalogue.tools, catalogue.featured, context.preference, new Set(context.assets), context.approach);
    }).join("");

    currentWorkflow = {
      schemaVersion: 1,
      generatedAt: new Date().toISOString(),
      generator: "ChemIsFree Workflow Builder",
      context: context,
      steps: plan.map(function (task) {
        const ranked = engine.rankTools(task, catalogue.tools, catalogue.featured, context.preference);
        return {
          id: task.id, order: task.step, group: task.group || "Workflow",
          title: task.title, summary: task.summary, requested: Boolean(task.requested),
          prerequisiteReason: task.reason || "", inputs: task.inputs || "",
          actions: Array.isArray(task.steps) ? task.steps : [],
          qualityChecks: Array.isArray(task.tips) ? task.tips : [],
          outputs: Array.isArray(task.outputs) ? task.outputs : [],
          quickStart: task.quickStart || "",
          recommendedTools: ranked.slice(0, 5).map(function (tool) {
            return {
              id: tool.id, name: tool.name, website: safeUrl(tool.website),
              repository: safeUrl(tool.repository), documentation: safeUrl(tool.documentation),
              interface: asArray(tool.interface), gpu: tool.gpu || "unknown",
              installation: asArray(tool.installation)
            };
          })
        };
      })
    };

    results.innerHTML = '<div class="workflow-results-heading"><div><p class="eyebrow">02 / GENERATED WORKFLOW</p>' +
      '<h2>Your project,<br>step by step.</h2></div><div class="workflow-summary">' +
      '<div class="workflow-summary-item"><strong>Target / context</strong><span>' + escapeHtml(target) + '</span></div>' +
      '<div class="workflow-summary-item"><strong>Organism</strong><span>' + escapeHtml(species) + '</span></div>' +
      '<div class="workflow-summary-item"><strong>Approach</strong><span>' + escapeHtml(approachLabel) + '</span></div>' +
      '<div class="workflow-summary-item"><strong>Tool preference</strong><span>' + escapeHtml(preferenceLabel) + '</span></div>' +
      '<div class="workflow-summary-item"><strong>Selected objectives</strong><span>' + requested + '</span></div>' +
      '<div class="workflow-summary-item"><strong>Existing inputs</strong><span>' + escapeHtml(assetLabels.join(", ") || "None marked") + '</span></div>' +
      '</div></div>' +
      '<p class="workflow-plan-note"><strong>' + plan.length + ' workflow stages generated.</strong> ' +
      requested + ' selected objective' + (requested === 1 ? "" : "s") + ' and ' + automatic + ' automatically added prerequisite' + (automatic === 1 ? "" : "s") +
      '. The plan is ordered to minimise backtracking. Each tool card uses the live featured catalogue metadata for official links, interface and installation route.</p>' +
      '<div class="workflow-plan">' + tasksHtml + '</div>' +
      '<section class="workflow-export-panel" aria-label="Save and export workflow">' +
        '<div class="workflow-export-copy"><strong>Keep this research plan</strong>' +
          '<p>Download a reproducible snapshot, save it in this browser or copy a link. Share links include the project context entered above.</p></div>' +
        '<div class="workflow-export-actions">' +
          '<button type="button" id="workflow-download-markdown">Download Markdown</button>' +
          '<button type="button" id="workflow-download-json">Download JSON</button>' +
          '<button type="button" id="workflow-save-device">Save on this device</button>' +
          '<button type="button" id="workflow-load-device">Load saved</button>' +
          '<button type="button" id="workflow-copy-share">Copy share link</button>' +
        '</div>' +
      '</section>' +
      '<div class="workflow-form-footer"><p>Review every structure, model assumption and experimental protocol before use.</p>' +
      '<div><button type="button" class="workflow-reset-button" id="edit-workflow-answers">← Edit selections</button>' +
      '<a class="button button-secondary" href="tools.html">Explore all tools ↗</a></div></div>';

    results.hidden = false;
    wireChemblFinder();
    wireCodeButtons();
    wireWorkflowActions();
  }

  function downloadWorkflowFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType + ";charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = filename;
    document.body.appendChild(anchor); anchor.click(); anchor.remove();
    URL.revokeObjectURL(url);
  }

  function workflowMarkdown(workflow) {
    const context = workflow.context || {};
    const lines = [
      "# " + (context.target ? "Research workflow: " + context.target : "ChemIsFree research workflow"),
      "", "- Generated: " + workflow.generatedAt,
      "- Organism: " + (context.species || "Not specified"),
      "- Approach: " + (context.approach || "Not specified"),
      "- Tool preference: " + (context.preference || "Not specified"),
      "- Project type: " + (context.project || "Not specified"),
      "- Selected objectives: " + (context.objectives || []).join(", "),
      "- Existing inputs: " + ((context.assets || []).join(", ") || "None marked"),
      "", "> Planning aid only. Validate every method, structure, model and experimental protocol independently.", ""
    ];
    (workflow.steps || []).forEach(function (step, index) {
      lines.push("## " + (index + 1) + ". " + step.title, "", step.summary || "");
      if (step.prerequisiteReason) lines.push("", "Automatically added prerequisite: " + step.prerequisiteReason);
      if (step.inputs) lines.push("", "**Input:** " + step.inputs);
      if (step.actions.length) { lines.push("", "**Actions**"); step.actions.forEach(item => lines.push("- " + item)); }
      if (step.qualityChecks.length) { lines.push("", "**Quality checks**"); step.qualityChecks.forEach(item => lines.push("- " + item)); }
      if (step.outputs.length) { lines.push("", "**Expected outputs**"); step.outputs.forEach(item => lines.push("- " + item)); }
      if (step.recommendedTools.length) {
        lines.push("", "**Recommended tools**");
        step.recommendedTools.forEach(tool => {
          const links = [tool.website, tool.repository, tool.documentation].filter(Boolean).join(" | ");
          lines.push("- " + tool.name + (links ? " — " + links : ""));
        });
      }
      lines.push("");
    });
    lines.push("---", "Generated by ChemIsFree — https://github.com/ChemIsFree/website");
    return lines.join("\n");
  }

  function buildWorkflowShareUrl(workflow) {
    const context = workflow.context || {};
    const params = new URLSearchParams();
    ["objectives", "assets"].forEach(key => { if (context[key] && context[key].length) params.set(key, context[key].join(",")); });
    ["target", "species", "project", "approach", "preference"].forEach(key => { if (context[key]) params.set(key, context[key]); });
    return window.location.origin + window.location.pathname + "?" + params.toString();
  }

  function wireWorkflowActions() {
    const markdown = document.getElementById("workflow-download-markdown");
    const json = document.getElementById("workflow-download-json");
    const save = document.getElementById("workflow-save-device");
    const load = document.getElementById("workflow-load-device");
    const share = document.getElementById("workflow-copy-share");
    markdown.addEventListener("click", function () {
      if (currentWorkflow) downloadWorkflowFile("chemisfree-workflow.md", workflowMarkdown(currentWorkflow), "text/markdown");
    });
    json.addEventListener("click", function () {
      if (currentWorkflow) downloadWorkflowFile("chemisfree-workflow.json", JSON.stringify(currentWorkflow, null, 2), "application/json");
    });
    save.addEventListener("click", function () {
      if (!currentWorkflow) return;
      try { localStorage.setItem("chemisfree.savedWorkflow.v1", JSON.stringify(currentWorkflow)); save.textContent = "Saved"; }
      catch (error) { save.textContent = "Storage unavailable"; }
    });
    load.addEventListener("click", function () {
      try {
        const saved = JSON.parse(localStorage.getItem("chemisfree.savedWorkflow.v1") || "null");
        if (!saved || !saved.context) { load.textContent = "No saved workflow"; return; }
        applyWorkflowContext(saved.context); form.requestSubmit();
      } catch (error) { load.textContent = "Could not load"; }
    });
    share.addEventListener("click", async function () {
      if (!currentWorkflow) return;
      const privateContext = Boolean(currentWorkflow.context.target || currentWorkflow.context.species);
      if (privateContext && !window.confirm("The share link includes the project context you entered. Do not share it if that information is confidential. Continue?")) return;
      const url = buildWorkflowShareUrl(currentWorkflow);
      try { await navigator.clipboard.writeText(url); share.textContent = "Link copied"; }
      catch (error) { window.prompt("Copy this workflow link:", url); }
    });
  }

  function applyWorkflowContext(context) {
    const setValue = function (selector, value) {
      const field = form.querySelector(selector);
      if (field && value !== undefined && value !== null) field.value = value;
    };
    setValue('[name="target"]', context.target || "");
    setValue('[name="species"]', context.species || "");
    setValue('[name="project"]', context.project || "small-molecule");
    ["preference", "approach"].forEach(function (name) {
      const value = context[name];
      if (!value) return;
      form.querySelectorAll('input[name="' + name + '"]').forEach(input => { input.checked = input.value === value; });
    });
    form.querySelectorAll('input[name="objective"], input[name="asset"]').forEach(function (input) {
      const values = input.name === "objective" ? (context.objectives || []) : (context.assets || []);
      input.checked = values.includes(input.value);
    });
    updateSelectionStatus();
  }

  function restoreSharedWorkflow() {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("objectives")) return;
    applyWorkflowContext({
      objectives: params.get("objectives").split(",").filter(Boolean),
      assets: (params.get("assets") || "").split(",").filter(Boolean),
      target: params.get("target") || "", species: params.get("species") || "",
      project: params.get("project") || "small-molecule",
      approach: params.get("approach") || "mixed",
      preference: params.get("preference") || "balanced"
    });
    form.requestSubmit();
  }

  async function fetchChemblJson(url, timeoutMs) {
    const controller = new AbortController();
    const timeout = window.setTimeout(function () { controller.abort(); }, timeoutMs || 10000);
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error("ChEMBL returned HTTP " + response.status);
      return await response.json();
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function sortTargets(records) {
    const preferred = (document.getElementById("planner-species").value || "").trim().toLowerCase();
    return records.slice().sort(function (a, b) {
      const aPreferred = preferred && String(a.organism || "").toLowerCase() === preferred;
      const bPreferred = preferred && String(b.organism || "").toLowerCase() === preferred;
      if (aPreferred !== bPreferred) return aPreferred ? -1 : 1;
      const aHuman = String(a.organism || "").toLowerCase() === "homo sapiens";
      const bHuman = String(b.organism || "").toLowerCase() === "homo sapiens";
      if (aHuman !== bHuman) return aHuman ? -1 : 1;
      const aSingle = String(a.targetType || "").toUpperCase() === "SINGLE PROTEIN";
      const bSingle = String(b.targetType || "").toUpperCase() === "SINGLE PROTEIN";
      if (aSingle !== bSingle) return aSingle ? -1 : 1;
      return (b.activityCount || -1) - (a.activityCount || -1) || a.searchOrder - b.searchOrder;
    });
  }

  async function countActivities(targetId) {
    const params = new URLSearchParams({
      target_chembl_id: targetId, standard_type__in: "IC50,Ki,EC50",
      standard_value__isnull: "false", limit: "1", only: "activity_id"
    });
    const json = await fetchChemblJson("https://www.ebi.ac.uk/chembl/api/data/activity.json?" + params, 7000);
    return Number(json.page_meta && json.page_meta.total_count || 0);
  }

  async function searchChemblTargets() {
    const button = document.getElementById("chembl-target-search");
    const statusEl = document.getElementById("chembl-finder-status");
    const list = document.getElementById("chembl-target-results");
    const exportPanel = document.getElementById("chembl-export-panel");
    const query = targetInput.value.trim();
    if (!query) {
      statusEl.textContent = "Enter a target/gene in the Project context section before searching.";
      return;
    }
    selectedChemblTarget = null;
    exportPanel.hidden = true;
    list.replaceChildren();
    button.disabled = true;
    statusEl.textContent = "Searching ChEMBL target records…";
    try {
      const params = new URLSearchParams({ q: query, limit: "20" });
      const json = await fetchChemblJson("https://www.ebi.ac.uk/chembl/api/data/target/search.json?" + params, 10000);
      const records = Array.isArray(json.targets) ? json.targets
        : (Array.isArray(json.target_search_results) ? json.target_search_results : []);
      const seen = new Set();
      const candidates = records.map(function (record, index) {
        const id = String(record.target_chembl_id || "");
        return {
          id: id, name: String(record.pref_name || "Unnamed target"),
          organism: String(record.organism || ""), targetType: String(record.target_type || ""),
          activityCount: null, searchOrder: index
        };
      }).filter(function (record) {
        if (!/^CHEMBL\d+$/i.test(record.id) || seen.has(record.id)) return false;
        seen.add(record.id);
        return true;
      });
      if (!candidates.length) {
        statusEl.textContent = "No ChEMBL target records matched. Check the spelling or use the official ChEMBL search link.";
        return;
      }
      statusEl.textContent = "Found " + candidates.length + " possible target records. Checking activity-record counts…";
      await Promise.all(candidates.map(async function (candidate) {
        try { candidate.activityCount = await countActivities(candidate.id); }
        catch (error) { candidate.activityCount = -1; }
      }));
      const ranked = sortTargets(candidates).slice(0, 10);
      list.innerHTML = ranked.map(function (record) {
        return '<article class="workflow-chembl-target"><div><strong>' + escapeHtml(record.name) + '</strong>' +
          '<small>' + escapeHtml(record.id + " · " + (record.organism || "organism unknown") + " · " + (record.targetType || "type unknown") +
          " · " + (record.activityCount >= 0 ? record.activityCount.toLocaleString() + " IC₅₀/Kᵢ/EC₅₀ records" : "count unavailable")) +
          '</small></div><button type="button" data-chembl-target="' + escapeHtml(record.id) + '">Use this target</button></article>';
      }).join("");
      list.querySelectorAll("[data-chembl-target]").forEach(function (item) {
        item.addEventListener("click", function () {
          selectedChemblTarget = ranked.find(function (record) { return record.id === item.dataset.chemblTarget; });
          document.getElementById("chembl-export-panel").hidden = false;
          document.getElementById("chembl-selected-target").textContent =
            selectedChemblTarget.name + " (" + selectedChemblTarget.id + "), " +
            selectedChemblTarget.organism + " · " + selectedChemblTarget.activityCount + " activity records";
          document.getElementById("chembl-download-status").textContent = "Choose one or more endpoints and export the original observations.";
        });
      });
      statusEl.textContent = "Showing " + ranked.length + " ranked matches. Preferred organism and single-protein records are prioritised; activity counts are measurements, not unique compounds.";
    } catch (error) {
      statusEl.textContent = "ChEMBL could not be reached in this browser session. Open the official ChEMBL link above or use DataWarrior's built-in database search.";
    } finally {
      button.disabled = false;
    }
  }

  function csvCell(value) {
    const text = value === undefined || value === null ? "" : String(value);
    return '"' + text.replace(/"/g, '""') + '"';
  }

  async function downloadChemblActivities() {
    if (!selectedChemblTarget || chemblDownloadBusy) return;
    const endpoints = Array.from(document.querySelectorAll('input[name="chembl-endpoint"]:checked')).map(function (item) { return item.value; });
    const statusEl = document.getElementById("chembl-download-status");
    if (!endpoints.length) {
      statusEl.textContent = "Select at least one endpoint.";
      return;
    }
    chemblDownloadBusy = true;
    const button = document.getElementById("download-chembl-activities");
    button.disabled = true;
    try {
      const target = selectedChemblTarget;
      const columns = ["activity_id","target_chembl_id","target_organism","molecule_chembl_id","standard_type",
        "standard_relation","standard_value","standard_units","pchembl_value","assay_chembl_id","assay_type",
        "assay_description","data_validity_comment","potential_duplicate","document_chembl_id","bao_label","src_id"];
      const pageSize = 1000;
      const maxRows = 50000;
      let offset = 0;
      let total = 0;
      let rows = [];
      while (offset < maxRows) {
        const params = new URLSearchParams({
          target_chembl_id: target.id, standard_type__in: endpoints.join(","),
          limit: String(pageSize), offset: String(offset), only: columns.join(",")
        });
        const json = await fetchChemblJson("https://www.ebi.ac.uk/chembl/api/data/activity.json?" + params, 16000);
        const page = Array.isArray(json.activities) ? json.activities : [];
        total = Number(json.page_meta && json.page_meta.total_count || total || page.length);
        rows = rows.concat(page);
        statusEl.textContent = "Downloading activity data: " + rows.length.toLocaleString() + " / " + Math.min(total || rows.length, maxRows).toLocaleString();
        if (!page.length || page.length < pageSize || rows.length >= total || rows.length >= maxRows) break;
        offset += pageSize;
      }
      if (!rows.length) {
        statusEl.textContent = "No activity records were returned for this target and endpoint selection.";
        return;
      }
      const csv = [columns.map(csvCell).join(",")].concat(rows.map(function (row) {
        return columns.map(function (column) { return csvCell(row[column]); }).join(",");
      })).join("\r\n");
      const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = target.id + "_" + endpoints.join("_") + "_activities.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      statusEl.textContent = "Downloaded " + rows.length.toLocaleString() + " activity observations. " +
        (total > rows.length ? "Browser limit reached; use DataWarrior/ChEMBL export for the complete set. " : "") +
        "Repeated measurements and assay/source metadata are preserved.";
    } catch (error) {
      statusEl.textContent = "The ChEMBL export failed. Retry or use the official ChEMBL/DataWarrior export route.";
    } finally {
      chemblDownloadBusy = false;
      button.disabled = false;
    }
  }

  function wireChemblFinder() {
    const searchButton = document.getElementById("chembl-target-search");
    const downloadButton = document.getElementById("download-chembl-activities");
    if (searchButton) searchButton.addEventListener("click", searchChemblTargets);
    if (downloadButton) downloadButton.addEventListener("click", downloadChemblActivities);
  }

  function wireCodeButtons() {
    results.querySelectorAll("[data-copy-code]").forEach(function (button) {
      button.addEventListener("click", async function () {
        const id = button.getAttribute("data-copy-code");
        const element = document.getElementById("workflow-code-" + id);
        if (!element) return;
        try {
          await navigator.clipboard.writeText(element.textContent);
          button.textContent = "Copied";
        } catch (error) {
          const range = document.createRange();
          range.selectNodeContents(element);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          button.textContent = "Select to copy";
        }
      });
    });
  }

  form.addEventListener("change", updateSelectionStatus);
  targetInput.addEventListener("input", updateSelectionStatus);

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const objectives = selectedObjectives();
    if (!objectives.length) {
      feedback.textContent = "Select at least one objective to build your workflow.";
      feedback.hidden = false;
      form.querySelector('input[name="objective"]').focus();
      return;
    }
    feedback.hidden = true;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Building workflow…";
    try {
      const catalogue = await loadCatalogue();
      const context = {
        objectives: objectives,
        assets: selectedAssets(),
        target: targetInput.value.trim(),
        species: document.getElementById("planner-species").value.trim(),
        project: document.getElementById("planner-project").value,
        approach: selectedRadio("approach"),
        preference: selectedRadio("preference") || "balanced"
      };
      const plan = engine.buildPlan(context, data);
      if (!plan.length) throw new Error("No matching workflow stages were found.");
      renderPlan(plan, context, catalogue);
      results.scrollIntoView({ behavior: "smooth", block: "start" });
      results.focus({ preventScroll: true });
    } catch (error) {
      feedback.textContent = "The workflow could not be built because the featured catalogue data did not load. Open Explore to access the tools, or refresh the page and try again. (" + String(error.message || error) + ")";
      feedback.hidden = false;
    } finally {
      submit.disabled = false;
      submit.innerHTML = 'Build my workflow <span aria-hidden="true">→</span>';
    }
  });

  document.getElementById("reset-workflow").addEventListener("click", function () {
    form.reset();
    results.innerHTML = "";
    results.hidden = true;
    feedback.hidden = true;
    updateSelectionStatus();
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.addEventListener("click", function (event) {
    const edit = event.target.closest("#edit-workflow-answers");
    if (edit) {
      form.scrollIntoView({ behavior: "smooth", block: "start" });
      targetInput.focus({ preventScroll: true });
    }
  });

  restoreSharedWorkflow();
  updateSelectionStatus();
})();
