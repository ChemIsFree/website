(function () {
  "use strict";
  const search = document.getElementById("compare-search");
  const results = document.getElementById("compare-search-results");
  const selectedEl = document.getElementById("compare-selected");
  const matrix = document.getElementById("compare-matrix");
  const count = document.getElementById("compare-selected-count");
  const selected = new Set((new URLSearchParams(location.search).get("ids") || "").split(",").filter(Boolean).slice(0, 4));
  let tools = [];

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
  function getSelected() { return tools.filter(tool => selected.has(tool.id)); }

  function renderSearch() {
    const query = search.value.trim().toLowerCase();
    const matches = tools.filter(tool => !selected.has(tool.id) && (
      !query || [tool.name, tool.description, ...(tool.domain || []), ...(tool.tasks || [])]
        .filter(Boolean).join(" ").toLowerCase().includes(query)
    )).slice(0, 12);
    results.innerHTML = matches.length ? matches.map(tool =>
      '<button class="compare-result" type="button" data-add-tool="' + escapeHtml(tool.id) + '">' +
        '<span><strong>' + escapeHtml(tool.name) + '</strong><small>' +
        escapeHtml(list(tool.domain)) + '</small></span><i>+ Add</i></button>'
    ).join("") : '<p class="compare-muted">No matching unselected tools. Try a broader search.</p>';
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
      '</span><button type="button" data-remove-tool="' + escapeHtml(tool.id) + '" aria-label="Remove ' +
      escapeHtml(tool.name) + '">×</button></div>'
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
  }

  results.addEventListener("click", event => {
    const button = event.target.closest("[data-add-tool]");
    if (!button || selected.size >= 4) return;
    selected.add(button.dataset.addTool);
    renderSelected();
  });
  selectedEl.addEventListener("click", event => {
    const button = event.target.closest("[data-remove-tool]");
    if (!button) return;
    selected.delete(button.dataset.removeTool);
    renderSelected();
  });
  search.addEventListener("input", renderSearch);
  document.getElementById("compare-clear").addEventListener("click", () => {
    selected.clear();
    renderSelected();
  });

  fetch("data/tools.json?v=2", { cache: "no-cache" })
    .then(response => { if (!response.ok) throw new Error("Catalogue HTTP " + response.status); return response.json(); })
    .then(data => {
      tools = data;
      Array.from(selected).forEach(id => { if (!tools.some(tool => tool.id === id)) selected.delete(id); });
      renderSelected();
    })
    .catch(error => {
      matrix.innerHTML = '<div class="compare-empty"><h3>Catalogue unavailable.</h3><p>' +
        escapeHtml(error.message) + '. Return to the catalogue and try again later.</p></div>';
    });
})();