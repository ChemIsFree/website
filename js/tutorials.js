(function () {
  "use strict";

  const data = window.CHEMISFREE_TUTORIAL_DATA;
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
    return String(tutorial.title || tutorial.toolId || "Tool").split(":")[0].trim();
  }

  function renderCoreTools() {
    const ids = data.coreToolIds || [];
    coreRoot.innerHTML = ids.map(function (id) {
      const tutorial = (data.tutorials || []).find(function (item) { return item.toolId === id; });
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

  function renderCard(tutorial) {
    const name = toolName(tutorial);
    const searchable = [tutorial.title, tutorial.summary, tutorial.area, tutorial.subsection, name].join(" ").toLowerCase();
    return '<article class="tutorial-index-card" data-area="' + escapeHtml(tutorial.area) +
      '" data-search="' + escapeHtml(searchable) + '">' +
      '<div class="tutorial-index-card-meta"><span>' + escapeHtml(tutorial.area || "Tutorial") +
      '</span><span>' + escapeHtml(tutorial.level || "Beginner") +
      '</span><span>' + escapeHtml(tutorial.duration || "20 min") + '</span></div>' +
      '<h3>' + escapeHtml(tutorial.title) + '</h3>' +
      '<p class="tutorial-index-summary">' + escapeHtml(tutorial.summary || "") + '</p>' +
      '<p class="tutorial-index-subsection">' + escapeHtml(tutorial.subsection || "Practical guide") + '</p>' +
      '<a class="tutorial-index-link" href="tutorial.html?id=' + encodeURIComponent(tutorial.id) +
      '">Open dedicated guide <span aria-hidden="true">→</span></a>' +
      '</article>';
  }

  function renderFilters() {
    filters.innerHTML = '<button type="button" class="is-active" data-area="all" aria-pressed="true">All tutorials</button>' +
      (data.categories || []).map(function (area) {
        return '<button type="button" data-area="' + escapeHtml(area) + '" aria-pressed="false">' +
          escapeHtml(area) + '</button>';
      }).join("");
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
      const areaMatch = area === "all" || card.getAttribute("data-area") === area;
      const searchMatch = !query || (card.getAttribute("data-search") || "").includes(query) ||
        (card.textContent || "").toLowerCase().includes(query);
      const show = areaMatch && searchMatch;
      card.hidden = !show;
      if (show) visible += 1;
    });
    count.textContent = visible + " of " + (data.tutorials || []).length + " guides";
    empty.hidden = visible !== 0;
  }

  function init() {
    if (!data || !Array.isArray(data.tutorials)) {
      grid.innerHTML = '<p class="tutorial-empty">Tutorial content could not be loaded. Please refresh the page.</p>';
      return;
    }
    renderCoreTools();
    renderFilters();
    grid.innerHTML = data.tutorials.map(renderCard).join("");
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