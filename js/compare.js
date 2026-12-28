(function () {
  "use strict";

  const search = document.getElementById("compare-search");
  const results = document.getElementById("compare-search-results");
  const selectedEl = document.getElementById("compare-selected");
  const matrix = document.getElementById("compare-matrix");
  const count = document.getElementById("compare-selected-count");
  const featuredToggle = document.getElementById("compare-featured-only");
  const browser = document.getElementById("compare-category-browser");
  const browserCount = document.getElementById("compare-browser-count");
  const selected = new Set((new URLSearchParams(location.search).get("ids") || "")
    .split(",").filter(Boolean).slice(0, 4));

  let tools = [];
  let featuredIds = new Set();
  let featuredByCategory = new Map();
  let catalogueReady = false;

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

  const categories = [
    { id: "target-identification", label: "Target Identification", priority: "target_identification_priority" },
    { id: "protein-structures", label: "Protein Structures", priority: "protein_structures_priority" },
    { id: "visualization", label: "Visualization and Drawing", priority: "visualization_priority" },
    { id: "binding-pockets", label: "Binding Pockets", priority: "binding_pockets_priority" },
    { id: "structure-based", label: "Structure-Based" },
    { id: "molecular-dynamics", label: "Molecular Dynamics" },
    { id: "cheminformatics", label: "Cheminformatics" },
    { id: "de-novo-design", label: "De Novo Design" },
    { id: "ligand-based-qsar", label: "Ligand-Based and QSAR" },
    { id: "admet-prediction", label: "ADMET Prediction" },
    { id: "retrosynthesis", label: "Retrosynthesis" },
    { id: "nomenclature-format-conversion", label: "Nomenclature and Format Conversion" },
    { id: "libraries-datasets", label: "Libraries and Datasets", priority: "libraries_datasets_priority" },
    { id: "organization", label: "Organization", priority: "organization_priority" }
  ];

  featuredByCategory = new Map(categories.map(category => [category.id, new Set()]));

  const fields = [
    ["Availability", tool => list(tool.access)],
    ["Licence", tool => tool.license || "Not specified"],
    ["Project status", tool => label(tool.status)],
    ["ChemIsFree verification", tool => label(tool.verification && tool.verification.status)],
    ["Last checked", tool => tool.verification && tool.verification.last_checked || "Not recorded"],
    ["Interface", tool => list(tool.interface)],
    ["Operating systems", tool => list(tool.platforms)],
    ["GPU requirement", tool => label(tool.gpu)],
    ["Installation", tool => list(tool.installation)],
    ["Programming languages", tool => list(tool.languages)],
    ["Research tasks", tool => list(tool.tasks)],
    ["Developers", tool => list(tool.developers)]
  ];

  function label(value) {
    if (!value) return "Not specified";
    return String(value).replace(/-/g, " ").replace(/\b\w/g, x => x.toUpperCase());
  }

  function list(value) {
    const values = Array.isArray(value) ? value.filter(Boolean) : value ? [value] : [];
    return values.length ? values.map(label).join(" · ") : "Not specified";
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }

  function getDomains(tool) {
    const value = tool && tool.domain;
    return Array.isArray(value) ? value : value ? [value] : [];
  }

  function isResource(tool) {
    if (tool.catalogue === "app") return false;
    if (tool.catalogue === "resource") return true;
    const type = String(tool.resource_type || tool.type || "").toLowerCase();
    return ["library", "database", "dataset", "educational", "tutorial", "resource"].includes(type);
  }

  function isGtoPdb(tool) {
    const name = String(tool.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
    const id = String(tool.id || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
    return name.includes("gtopdb") || name.includes("guidetopharmacology") ||
      id.includes("gtopdb") || id.includes("guidetopharmacology");
  }

  function isResourceInCategory(tool, categoryId) {
    if (categoryId === "target-identification" && isGtoPdb(tool)) return false;
    return isResource(tool);
  }

  function getSelected() {
    return tools.filter(tool => selected.has(String(tool.id)));
  }

  function searchMatches(tool, query) {
    if (!query) return true;
    const domainLabels = getDomains(tool).map(id => {
      const category = categories.find(item => item.id === id);
      return category ? category.label : id;
    });
    const searchable = [
      tool.name, tool.description, tool.type, tool.resource_type, tool.catalogue,
      tool.license, tool.website, tool.repository, tool.documentation,
      ...(Array.isArray(tool.category) ? tool.category : []),
      ...(Array.isArray(tool.interface) ? tool.interface : []),
      ...(Array.isArray(tool.access) ? tool.access : []),
      ...(Array.isArray(tool.developers) ? tool.developers : []),
      ...(Array.isArray(tool.languages) ? tool.languages : []),
      ...domainLabels,
      ...(Array.isArray(tool.tasks) ? tool.tasks.map(task => String(task).replace(/-/g, " ")) : [])
    ].filter(Boolean).join(" ").toLowerCase();
    return searchable.includes(query);
  }

  function categoryTools(category) {
    const all = tools.filter(tool => getDomains(tool).includes(category.id));
    const categoryFeaturedIds = featuredByCategory.get(category.id) || new Set();
    const visible = all.filter(tool =>
      (!featuredToggle.checked ||
        isResourceInCategory(tool, category.id) ||
        categoryFeaturedIds.has(String(tool.id))) &&
      searchMatches(tool, search.value.trim().toLowerCase())
    );

    visible.sort((a, b) => {
      if (category.priority) {
        const rawA = a[category.priority], rawB = b[category.priority];
        const pA = rawA === null || rawA === undefined || rawA === "" || !Number.isFinite(Number(rawA))
          ? Number.MAX_SAFE_INTEGER : Number(rawA);
        const pB = rawB === null || rawB === undefined || rawB === "" || !Number.isFinite(Number(rawB))
          ? Number.MAX_SAFE_INTEGER : Number(rawB);
        if (pA !== pB) return pA - pB;
      }
      if (category.id === "protein-structures") {
        const isPdb = tool => String(tool.id || "").toLowerCase() === "rcsb-pdb" ||
          String(tool.name || "").toLowerCase().includes("rcsb protein data bank");
        const pdbDifference = Number(isPdb(b)) - Number(isPdb(a));
        if (pdbDifference) return pdbDifference;
      }
      return String(a.name || "").localeCompare(String(b.name || ""));
    });

    return { all, visible };
  }

  function toolButton(tool) {
    const id = String(tool.id);
    const isSelected = selected.has(id);
    const atLimit = selected.size >= 4;
    const disabled = isSelected || atLimit;
    const action = isSelected ? "Selected" : atLimit ? "Limit reached" : "+ Add";
    return '<button class="compare-category-tool' + (isSelected ? ' is-selected' : '') +
      '" type="button" data-add-tool="' + escapeHtml(id) + '" aria-label="' +
      escapeHtml((isSelected ? "Already selected: " : "Add ") + tool.name) +
      '" aria-pressed="' + (isSelected ? "true" : "false") + '"' +
      (disabled ? " disabled" : "") + '><strong>' + escapeHtml(tool.name) +
      '</strong><small>' + action + '</small></button>';
  }

  function renderBrowser() {
    if (!catalogueReady) return;
    const query = search.value.trim().toLowerCase();
    const previousState = new Map(Array.from(browser.querySelectorAll(".compare-category")).map(group => {
      const list = group.querySelector(".compare-category-tools");
      return [group.dataset.category, { open: group.open, scrollTop: list ? list.scrollTop : 0 }];
    }));
    const categoryGroups = categories.map(category => {
      const { all, visible } = categoryTools(category);
      const wasOpen = previousState.has(category.id) ? previousState.get(category.id).open : true;
      const toolsHtml = visible.length
        ? visible.map(toolButton).join("")
        : '<p class="compare-category-empty">' +
          (query ? "No tools in this category match the current search." :
            featuredToggle.checked ? "No featured entries in this category." : "No entries in this category.") +
          '</p>';
      return '<details class="compare-category"' + (wasOpen ? " open" : "") + ' data-category="' + category.id + '">' +
        '<summary>' + escapeHtml(category.label) + '<span>' +
        visible.length + " shown / " + all.length + " total" +
        '</span></summary><div class="compare-category-tools" tabindex="0" aria-label="' +
        escapeHtml(category.label + " tools") + '">' + toolsHtml + '</div>' +
        '<div class="compare-category-tool-count"><span>' + visible.length +
        ' shown</span><span>' + all.length + ' in catalogue</span></div></details>';
    });

    const uniqueVisible = new Set();
    categories.forEach(category => categoryTools(category).visible.forEach(tool => uniqueVisible.add(String(tool.id))));
    const categoryInstances = categories.reduce((total, category) => total + categoryTools(category).visible.length, 0);
    browserCount.textContent = uniqueVisible.size.toLocaleString() + " unique entries · " +
      categoryInstances.toLocaleString() + " category placements · " +
      categories.length + " categories" + (featuredToggle.checked ? " · Featured view" : " · Full catalogue");

    browser.innerHTML = categoryGroups.join("");
    previousState.forEach((state, categoryId) => {
      const list = browser.querySelector('[data-category="' + categoryId + '"] .compare-category-tools');
      if (list) list.scrollTop = state.scrollTop;
    });
    if (selected.size >= 4) {
      browser.querySelectorAll("[data-add-tool]:not(:disabled)").forEach(button => {
        button.disabled = true;
        button.querySelector("small").textContent = "Limit reached";
      });
    }
  }

  function renderSearch() {
    const query = search.value.trim().toLowerCase();
    if (!query || !catalogueReady) {
      results.innerHTML = "";
      return;
    }

    const matches = tools.filter(tool =>
      !selected.has(String(tool.id)) &&
      (!featuredToggle.checked || isResource(tool) || featuredIds.has(String(tool.id))) &&
      searchMatches(tool, query)
    ).slice(0, 12);

    results.innerHTML = matches.length ? matches.map(tool =>
      '<button class="compare-result" type="button" data-add-tool="' + escapeHtml(tool.id) + '">' +
      '<span><strong>' + escapeHtml(tool.name) + '</strong><small>' +
      escapeHtml(list(getDomains(tool))) + '</small></span><i>+ Add</i></button>'
    ).join("") : '<p class="compare-muted">No matching unselected tools in this view. Try another term or turn off “Featured only”.</p>';
  }

  function syncUrl() {
    const params = new URLSearchParams(location.search);
    if (selected.size) params.set("ids", Array.from(selected).join(","));
    else params.delete("ids");
    history.replaceState(null, "", location.pathname + (params.toString() ? "?" + params.toString() : ""));
  }

  function renderSelected() {
    const items = getSelected();
    count.textContent = items.length + " / 4";
    selectedEl.innerHTML = items.length ? items.map(tool =>
      '<div class="compare-selected-chip"><span>' + escapeHtml(tool.name) +
      '</span><button type="button" data-remove-tool="' + escapeHtml(tool.id) +
      '" aria-label="Remove ' + escapeHtml(tool.name) + '">×</button></div>'
    ).join("") : '<p class="compare-muted">Choose at least two tools to compare them.</p>';

    if (items.length < 2) {
      matrix.innerHTML = '<div class="compare-empty"><h3>Your comparison will appear here.</h3><p>Select at least two catalogue entries above.</p></div>';
    } else {
      const header = '<tr><th scope="col">Criterion</th>' + items.map(tool =>
        '<th scope="col"><a href="tool.html?id=' + encodeURIComponent(tool.id) + '">' +
        escapeHtml(tool.name) + ' ↗</a></th>'
      ).join("") + '</tr>';
      const body = fields.map(([name, getter]) =>
        '<tr><th scope="row">' + escapeHtml(name) + '</th>' +
        items.map(tool => '<td>' + escapeHtml(getter(tool)) + '</td>').join("") + '</tr>'
      ).join("");
      matrix.innerHTML = '<div class="compare-table-wrap"><table class="compare-table"><thead>' +
        header + '</thead><tbody>' + body + '</tbody></table></div>' +
        '<p class="compare-table-note">Use this matrix to identify practical differences. Scientific performance must be evaluated using suitable benchmarks and task-specific validation.</p>';
    }

    syncUrl();
    renderSearch();
    renderBrowser();
  }

  function addTool(button) {
    if (!button || selected.size >= 4) return;
    const id = button.dataset.addTool;
    if (!id || selected.has(id) || !tools.some(tool => String(tool.id) === id)) return;
    selected.add(id);
    renderSelected();
    const removeButton = Array.from(selectedEl.querySelectorAll("[data-remove-tool]"))
      .find(element => element.dataset.removeTool === id);
    if (removeButton) removeButton.focus({ preventScroll: true });
  }

  results.addEventListener("click", event => addTool(event.target.closest("[data-add-tool]")));
  browser.addEventListener("click", event => addTool(event.target.closest("[data-add-tool]")));

  selectedEl.addEventListener("click", event => {
    const button = event.target.closest("[data-remove-tool]");
    if (!button) return;
    selected.delete(button.dataset.removeTool);
    renderSelected();
  });

  search.addEventListener("input", () => {
    renderSearch();
    renderBrowser();
  });

  featuredToggle.addEventListener("change", () => {
    renderSearch();
    renderBrowser();
  });

  document.getElementById("compare-clear").addEventListener("click", () => {
    selected.clear();
    renderSelected();
  });

  Promise.all([
    fetch("data/tools.json?v=4", { cache: "no-cache" }),
    fetch("data/featured_tools.json", { cache: "no-cache" })
  ])
    .then(async responses => {
      for (const response of responses) {
        if (!response.ok) throw new Error("Catalogue request failed (HTTP " + response.status + ").");
      }
      return Promise.all(responses.map(response => response.json()));
    })
    .then(([catalogue, featuredCatalogue]) => {
      tools = Array.isArray(catalogue) ? catalogue : [];
      const featuredDomains = featuredCatalogue && featuredCatalogue.domains || {};
      Object.entries(featuredDomains).forEach(([key, entry]) => {
        const mappedCategories = categories.some(category => category.id === key)
          ? [key] : (FEATURED_DOMAIN_MAP[key] || []);
        const ids = entry && Array.isArray(entry.tools) ? entry.tools : [];
        ids.forEach(id => {
          const toolId = String(id);
          featuredIds.add(toolId);
          mappedCategories.forEach(categoryId => {
            const categorySet = featuredByCategory.get(categoryId);
            if (categorySet) categorySet.add(toolId);
          });
        });
      });

      Array.from(selected).forEach(id => {
        if (!tools.some(tool => String(tool.id) === id)) selected.delete(id);
      });

      catalogueReady = true;
      renderSelected();
    })
    .catch(error => {
      browserCount.textContent = "Catalogue unavailable";
      browser.innerHTML = '<p class="compare-muted">' + escapeHtml(error.message) + '</p>';
      matrix.innerHTML = '<div class="compare-empty"><h3>Catalogue unavailable.</h3><p>' +
        escapeHtml(error.message) + ' Return to the catalogue and try again later.</p></div>';
    });
})();
