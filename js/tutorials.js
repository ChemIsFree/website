(function () {
  "use strict";

  const data = window.CHEMISFREE_TUTORIAL_DATA;
  const taxonomy = window.CHEMISFREE_TUTORIAL_TAXONOMY || [];
  const coreRoot = document.getElementById("tutorial-core-tools");
  const grid = document.getElementById("tutorial-grid");
  const filters = document.getElementById("tutorial-filters");
  const search = document.getElementById("tutorial-search");
  const count = document.getElementById("tutorial-count");
  const empty = document.getElementById("tutorial-empty");

  function escapeHtml(value) {
    return String(value === undefined || value === null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }

  function toolName(tutorial) {
    const title = String(tutorial.title || tutorial.toolId || "Tool");
    return title.indexOf(":") >= 0 ? title.split(":")[0].trim() : title;
  }

  function tutorialById(id) {
    return (data.tutorials || []).find(function (item) { return item.id === id; }) || null;
  }

  function renderCoreTools() {
    const ids = data.coreToolIds || [];
    const coreTutorialIds = {
      "pymol-open-source": "pymol",
      "datawarrior": "datawarrior",
      "catalist": "catalist",
      "rcsb-pdb": "rcsb-pdb",
      "open-babel": "openbabel",
      "knime": "knime"
    };
    coreRoot.innerHTML = ids.map(function (id) {
      const tutorial = (data.tutorials || []).find(function (item) {
        return item.id === coreTutorialIds[id];
      }) || (data.tutorials || []).find(function (item) { return item.toolId === id; });
      if (!tutorial) return "";
      const name = toolName(tutorial);
      return '<article class="tutorial-core-card">' +
        '<p class="tutorial-core-kicker">GENERAL-USE TOOL</p>' +
        '<h3>' + escapeHtml(name) + '</h3>' +
        '<p>' + escapeHtml(tutorial.summary || "") + '</p>' +
        '<div class="tutorial-core-actions">' +
        '<a href="tutorial.html?id=' + encodeURIComponent(tutorial.id) + '">Open practical guide ↗</a>' +
        '<a href="tool.html?id=' + encodeURIComponent(id) + '">Tool profile ↗</a>' +
        '</div></article>';
    }).join("");
  }

  function renderSubcategoryCard(entry) {
    const tutorial = tutorialById(entry.tutorialId);
    if (!tutorial) return "";
    const searchText = [
      entry.category, entry.subcategory, entry.toolName,
      tutorial.title, tutorial.summary, tutorial.area
    ].join(" ").toLowerCase();
    return '<article class="tutorial-index-card" data-area="' + escapeHtml(entry.category) +
      '" data-search="' + escapeHtml(searchText) + '">' +
      '<div class="tutorial-index-card-meta"><span>' + escapeHtml(entry.category) +
      '</span><span>' + escapeHtml(tutorial.level || "Beginner") +
      '</span><span>' + escapeHtml(tutorial.duration || "20 min") + '</span></div>' +
      '<p class="tutorial-index-subcategory">' + escapeHtml(entry.subcategory) + '</p>' +
      '<h3>' + escapeHtml(entry.toolName) + '</h3>' +
      '<p class="tutorial-index-summary">' + escapeHtml(tutorial.summary || "") + '</p>' +
      '<a class="tutorial-index-link" href="tutorial.html?id=' + encodeURIComponent(tutorial.id) +
      '">Open practical guide <span aria-hidden="true">→</span></a>' +
      '</article>';
  }

  function renderAdditionalCard(tutorial) {
    const name = toolName(tutorial);
    const searchText = [tutorial.title, tutorial.summary, tutorial.area, tutorial.subsection, name].join(" ").toLowerCase();
    return '<article class="tutorial-index-card tutorial-index-card-additional" data-area="' + escapeHtml(tutorial.area || "Additional guides") +
      '" data-search="' + escapeHtml(searchText) + '">' +
      '<div class="tutorial-index-card-meta"><span>ADDITIONAL GUIDE</span><span>' + escapeHtml(tutorial.level || "Beginner") +
      '</span><span>' + escapeHtml(tutorial.duration || "20 min") + '</span></div>' +
      '<p class="tutorial-index-subcategory">' + escapeHtml(tutorial.subsection || tutorial.area || "Practical guide") + '</p>' +
      '<h3>' + escapeHtml(name) + '</h3>' +
      '<p class="tutorial-index-summary">' + escapeHtml(tutorial.summary || "") + '</p>' +
      '<a class="tutorial-index-link" href="tutorial.html?id=' + encodeURIComponent(tutorial.id) +
      '">Open practical guide <span aria-hidden="true">→</span></a>' +
      '</article>';
  }

  function renderFilters() {
    const areas = Array.from(new Set(taxonomy.map(function (entry) { return entry.category; })));
    filters.innerHTML = '<button type="button" class="is-active" data-area="all" aria-pressed="true">All tutorials</button>' +
      areas.map(function (area) {
        return '<button type="button" data-area="' + escapeHtml(area) + '" aria-pressed="false">' +
          escapeHtml(area) + '</button>';
      }).join("") +
      '<button type="button" data-area="Additional guides" aria-pressed="false">Additional guides</button>';
  }

  function activeArea() {
    const button = filters.querySelector("button.is-active");
    return button ? button.getAttribute("data-area") : "all";
  }

  function applyFilters() {
    const query = search.value.trim().toLowerCase();
    const area = activeArea();
    let visible = 0;
    grid.querySelectorAll(".tutorial-index-card").forEach(function (card) {
      const cardArea = card.getAttribute("data-area");
      const areaMatch = area === "all" ||
        (area === "Additional guides" && card.classList.contains("tutorial-index-card-additional")) ||
        cardArea === area;
      const searchMatch = !query || (card.getAttribute("data-search") || "").includes(query) ||
        (card.textContent || "").toLowerCase().includes(query);
      const show = areaMatch && searchMatch;
      card.hidden = !show;
      if (show) visible += 1;
    });
    count.textContent = visible + " of " + grid.querySelectorAll(".tutorial-index-card").length + " guide entries";
    empty.hidden = visible !== 0;
  }

  function init() {
    if (!data || !Array.isArray(data.tutorials) || !Array.isArray(taxonomy)) {
      grid.innerHTML = '<p class="tutorial-empty">Tutorial content could not be loaded. Please refresh the page.</p>';
      return;
    }
    const missing = taxonomy.filter(function (entry) { return !tutorialById(entry.tutorialId); });
    if (missing.length) {
      grid.innerHTML = '<p class="tutorial-empty">Some curated tutorial links are unavailable. Please check the tutorial data.</p>';
      return;
    }

    renderCoreTools();
    renderFilters();

    const indexedIds = new Set(taxonomy.map(function (entry) { return entry.tutorialId; }));
    const subcategoryCards = taxonomy.map(renderSubcategoryCard).join("");
    const additional = data.tutorials.filter(function (item) { return !indexedIds.has(item.id); });
    const additionalCards = additional.map(renderAdditionalCard).join("");
    grid.innerHTML = subcategoryCards + additionalCards;
    applyFilters();

    filters.addEventListener("click", function (event) {
      const button = event.target.closest("button[data-area]");
      if (!button) return;
      filters.querySelectorAll("button[data-area]").forEach(function (item) {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", active ? "true" : "false");
      });
      applyFilters();
    });
    search.addEventListener("input", applyFilters);
  }

  init();
})();