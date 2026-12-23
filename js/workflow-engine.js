(function (root) {
  "use strict";

  function asSet(values) {
    return new Set(Array.isArray(values) ? values : []);
  }

  function buildPlan(options, data) {
    const input = options || {};
    const definitions = data && Array.isArray(data.tasks) ? data.tasks : [];
    const byId = new Map(definitions.map(function (task) { return [task.id, task]; }));
    const assets = asSet(input.assets);
    const requestedIds = Array.from(new Set(input.objectives || [])).filter(function (id) {
      return byId.has(id);
    });
    const targetKnown = assets.has("target") || Boolean(String(input.target || "").trim());
    if (targetKnown) assets.add("target");

    const planned = new Map();
    function add(id, reason, requested) {
      if (!byId.has(id)) return;
      const existing = planned.get(id);
      if (existing) {
        if (requested) {
          existing.requested = true;
          existing.autoAdded = false;
          existing.reason = "";
        } else if (!existing.requested && reason && !existing.reason) {
          existing.reason = reason;
        }
        return;
      }
      planned.set(id, {
        id: id,
        requested: Boolean(requested),
        autoAdded: !requested,
        reason: requested ? "" : (reason || "Added as a prerequisite for your selected objective.")
      });
    }
    function needTarget(reason) {
      if (!assets.has("target")) add("target-evidence", reason || "A verified target is needed before structure/data selection.", false);
    }
    function needProtein(reason) {
      if (!assets.has("protein") && !assets.has("complex")) {
        needTarget("A target/accession is needed to find the protein structure.");
        add("protein-structure", reason || "A protein structure is needed for the downstream analysis.", false);
      }
    }
    function needPocket(reason) {
      if (!assets.has("pocket") && !assets.has("complex")) {
        needProtein("A protein structure is needed before the binding site can be assessed.");
        add("pocket-analysis", reason || "A binding-site definition is needed for the selected structure-based workflow.", false);
      }
    }
    function needCompounds(reason) {
      if (!assets.has("compounds") && !assets.has("complex")) {
        add("compound-sourcing", reason || "A compound set is needed for the selected analysis.", false);
      }
    }
    function needDocking(reason) {
      if (!assets.has("complex")) {
        needProtein("A protein structure is needed to generate a protein–ligand complex.");
        needPocket("A binding-site definition is needed before docking.");
        needCompounds("Candidate molecules are needed before docking can be run.");
        add("docking", reason || "A ligand-bound structure or docked pose is needed for this analysis.", false);
      }
    }

    requestedIds.forEach(function (id) { add(id, "", true); });

    requestedIds.forEach(function (id) {
      switch (id) {
        case "bioactivity-data":
          needTarget("Bioactivity records must be linked to the correct target, organism and protein construct.");
          break;
        case "protein-structure":
          needTarget("A target/accession is needed to identify the relevant protein structure.");
          break;
        case "pocket-analysis":
          if (!assets.has("protein") && !assets.has("complex") && !assets.has("pocket")) {
            needProtein("Pocket detection requires a protein structure as input.");
          }
          break;
        case "docking":
          if (!assets.has("protein") && !assets.has("complex")) needProtein("Docking requires a protein structure.");
          if (!assets.has("pocket") && !assets.has("complex")) needPocket("Docking requires a selected search site or pocket.");
          needCompounds("Docking requires candidate ligand structures.");
          break;
        case "interaction-analysis":
        case "molecular-dynamics":
          needDocking(id === "interaction-analysis"
            ? "Interaction analysis needs a ligand-bound complex or docking pose."
            : "Molecular dynamics needs a prepared protein–ligand complex to simulate.");
          break;
        case "target-prediction":
          needCompounds("Ligand-based target prediction requires at least one compound structure.");
          break;
        case "qsar":
          if (!assets.has("activity")) {
            needTarget("A target/accession is needed to retrieve target-linked activity records.");
            add("bioactivity-data", "QSAR requires measured activity data for a defined endpoint.", false);
          }
          break;
        case "molecular-design":
          needCompounds("A seed ligand/scaffold or reference set is needed to guide molecular design.");
          if (input.approach === "structure-based" || input.approach === "mixed") {
            if (!assets.has("pocket") && !assets.has("complex")) needPocket("Your selected structure-based/mixed design approach needs a characterised binding site.");
          }
          break;
        case "admet":
          needCompounds("ADMET profiling needs a structure set to evaluate.");
          break;
        case "synthesis":
          needCompounds("Retrosynthesis needs the target molecules you intend to make.");
          break;
        case "protein-design":
          if (!assets.has("protein-sequence") && !assets.has("protein") && !assets.has("complex")) {
            needTarget("A target/sequence accession is needed to define the protein design problem.");
          }
          break;
      }
    });

    return definitions.filter(function (task) { return planned.has(task.id); }).map(function (task, index) {
      const flags = planned.get(task.id);
      return Object.assign({}, task, flags, { step: index + 1 });
    });
  }

  function featuredIds(featured) {
    const ids = new Set();
    const domains = featured && featured.domains ? featured.domains : {};
    Object.keys(domains).forEach(function (key) {
      const list = domains[key] && Array.isArray(domains[key].tools) ? domains[key].tools : [];
      list.forEach(function (id) { ids.add(String(id)); });
    });
    return ids;
  }

  function interfaceScore(tool, preference) {
    const interfaces = Array.isArray(tool.interface)
      ? tool.interface.map(function (value) { return String(value).toLowerCase(); }) : [];
    const gui = interfaces.some(function (value) { return value === "web" || value === "gui" || value === "desktop"; });
    const code = interfaces.some(function (value) { return value === "cli" || value === "python" || value === "notebook" || value === "api"; });
    if (preference === "gui-first") return gui ? 0 : (code ? 2 : 1);
    if (preference === "code-first") return code ? 0 : (gui ? 2 : 1);
    return gui && code ? 0 : (gui ? 1 : (code ? 2 : 3));
  }

  function rankTools(task, tools, featured, preference) {
    const list = Array.isArray(tools) ? tools : [];
    const byId = new Map(list.map(function (tool) { return [String(tool.id), tool]; }));
    const approved = featuredIds(featured);
    const candidates = (task.tools || []).map(function (id, index) {
      const tool = byId.get(String(id));
      if (!tool || !approved.has(String(id))) return null;
      return { tool: tool, editorialRank: index, interfaceRank: interfaceScore(tool, preference || "balanced") };
    }).filter(Boolean);

    candidates.sort(function (a, b) {
      if (task.id === "reagent-management") {
        if (a.tool.id === "catalist") return -1;
        if (b.tool.id === "catalist") return 1;
      }
      return a.interfaceRank - b.interfaceRank || a.editorialRank - b.editorialRank;
    });
    return candidates.slice(0, 5).map(function (item, index) {
      return Object.assign({}, item.tool, { recommendationRank: index + 1 });
    });
  }

  const engine = { buildPlan: buildPlan, rankTools: rankTools, featuredIds: featuredIds };
  root.ChemIsFreeWorkflowEngine = engine;
  if (typeof module !== "undefined" && module.exports) module.exports = engine;
})(typeof window !== "undefined" ? window : globalThis);
