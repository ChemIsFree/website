(function () {
  "use strict";

  const data = window.CHEMISFREE_TUTORIAL_DATA;
  const coreRoot = document.getElementById("tutorial-core-tools");
  const grid = document.getElementById("tutorial-grid");
  const filters = document.getElementById("tutorial-filters");
  const search = document.getElementById("tutorial-search");
  const count = document.getElementById("tutorial-count");
  const empty = document.getElementById("tutorial-empty");
  let catalogue = [];

  function escapeHtml(value) {
    return String(value === undefined || value === null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }

  function safeUrl(value) {
    const candidate = Array.isArray(value) ? value.find(Boolean) : value;
    if (!candidate) return "";
    try {
      const url = new URL(String(candidate));
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch (error) {
      return "";
    }
  }

  function link(label, url) {
    const safe = safeUrl(url);
    return safe ? '<a href="' + escapeHtml(safe) + '" target="_blank" rel="noopener noreferrer">' +
      escapeHtml(label) + ' ↗</a>' : "";
  }

  function toolFor(id) {
    return catalogue.find(function (tool) { return String(tool.id) === String(id); }) || null;
  }

  function toolLinks(tutorial, tool) {
    const links = [];
    if (tool) {
      const website = safeUrl(tool.website);
      const repository = safeUrl(tool.repository);
      const documentation = safeUrl(tool.documentation);
      if (website) links.push(link("Official site", website));
      if (repository && repository !== website) links.push(link("Repository", repository));
      if (documentation && documentation !== website && documentation !== repository) links.push(link("Documentation", documentation));
      links.push('<a href="tool.html?id=' + encodeURIComponent(tool.id) + '">ChemIsFree tool profile ↗</a>');
    }
    (tutorial.links || []).forEach(function (item) {
      const html = link(item.title, item.url);
      if (html) links.push(html);
    });
    return Array.from(new Set(links)).join("");
  }

  function renderCoreTools() {
    const ids = data.coreToolIds || [];
    const tutorials = data.tutorials || [];
    coreRoot.innerHTML = ids.map(function (id) {
      const tool = toolFor(id);
      const tutorial = tutorials.find(function (item) { return item.toolId === id; });
      if (!tutorial) return "";
      const name = tool ? tool.name : tutorial.title;
      const description = tool ? tool.description : tutorial.summary;
      return '<article class="tutorial-core-card">' +
        '<p class="tutorial-core-kicker">GENERAL-USE TOOL</p>' +
        '<h3>' + escapeHtml(name) + '</h3>' +
        '<p>' + escapeHtml(description) + '</p>' +
        '<div class="tutorial-core-actions"><a href="tutorials.html#tutorial-' + encodeURIComponent(tutorial.id) + '">Read beginner guide ↗</a>' +
        (tool ? '<a href="tool.html?id=' + encodeURIComponent(tool.id) + '">Tool profile ↗</a>' : "") +
        '</div></article>';
    }).join("");
  }

  function renderStep(step, index) {
    const stepTitle = step && step.title ? step.title : "Step " + (index + 1);
    const stepText = step && step.text ? step.text : "";
    return '<li class="tutorial-step"><span class="tutorial-step-index">' +
      String(index + 1).padStart(2, "0") + '</span><div><h4>' + escapeHtml(stepTitle) +
      '</h4><p>' + escapeHtml(stepText) + '</p></div></li>';
  }

  function renderCode(code, tutorialId, index) {
    const codeId = "tutorial-code-" + tutorialId + "-" + index;
    return '<section class="tutorial-code-block"><div class="tutorial-code-head"><span>' +
      escapeHtml(code.title || "EXAMPLE") + (code.lang ? ' · ' + escapeHtml(code.lang.toUpperCase()) : "") +
      '</span><button type="button" class="tutorial-copy-button" data-copy-code="' + escapeHtml(codeId) + '">Copy</button></div>' +
      '<pre><code id="' + escapeHtml(codeId) + '">' + escapeHtml(code.code || "") + '</code></pre>' +
      (code.note ? '<p class="tutorial-code-note">' + escapeHtml(code.note) + '</p>' : "") +
      '</section>';
  }

  function renderTutorial(tutorial) {
    const tool = toolFor(tutorial.toolId);
    const toolName = tool ? tool.name : tutorial.toolId;
    const steps = (tutorial.steps || []).map(renderStep).join("");
    const prerequisites = (tutorial.prerequisites || []).map(function (item) {
      return "<li>" + escapeHtml(item) + "</li>";
    }).join("");
    const tips = (tutorial.tips || []).map(function (item) {
      return "<li>" + escapeHtml(item) + "</li>";
    }).join("");
    const codes = (tutorial.codes || []).map(function (item, index) {
      return renderCode(item, tutorial.id, index);
    }).join("");
    const resourceLinks = toolLinks(tutorial, tool);
    const featuredClass = tutorial.featured ? " tutorial-card-featured" : "";

    return '<details class="tutorial-card' + featuredClass + '" id="tutorial-' + escapeHtml(tutorial.id) +
      '" data-area="' + escapeHtml(tutorial.area) + '" data-search="' +
      escapeHtml([tutorial.title, tutorial.summary, tutorial.area, tutorial.subsection, toolName].join(" ").toLowerCase()) + '">' +
      '<summary class="tutorial-card-summary"><div class="tutorial-card-heading">' +
      '<div class="tutorial-card-meta"><span>' + escapeHtml(tutorial.area) + '</span><span>' + escapeHtml(tutorial.level || "Beginner") +
      '</span><span>' + escapeHtml(tutorial.duration || "20 min") + '</span></div>' +
      '<h3>' + escapeHtml(tutorial.title) + '</h3><p>' + escapeHtml(tutorial.summary) + '</p>' +
      '<small class="tutorial-subcategory">' + escapeHtml(tutorial.subsection || "Practical guide") + '</small></div>' +
      '<span class="tutorial-open-label">Open tutorial <span aria-hidden="true">＋</span></span></summary>' +
      '<div class="tutorial-detail">' +
      '<div class="tutorial-detail-intro"><p>' + escapeHtml(tutorial.intro || "") + '</p>' +
      (tool ? '<div class="tutorial-associated-tool"><strong>' + escapeHtml(toolName) + '</strong><span>Catalogue interface: ' +
        escapeHtml(Array.isArray(tool.interface) ? tool.interface.join(" · ") : "See profile") + '</span></div>' : "") +
      '</div>' +
      (prerequisites ? '<section class="tutorial-detail-section"><h4>Before you start</h4><ul class="tutorial-prereq-list">' + prerequisites + '</ul></section>' : "") +
      '<section class="tutorial-detail-section"><h4>Step-by-step guide</h4><ol class="tutorial-steps">' + steps + '</ol></section>' +
      (codes ? '<section class="tutorial-detail-section"><h4>Copyable examples</h4>' + codes + '</section>' : "") +
      (tips ? '<section class="tutorial-detail-section tutorial-tips-section"><h4>Practical tips and common pitfalls</h4><ul>' + tips + '</ul></section>' : "") +
      (resourceLinks ? '<section class="tutorial-detail-section tutorial-resources"><h4>Official resources and related tools</h4><div>' + resourceLinks + '</div></section>' : "") +
      '</div></details>';
  }

  function renderFilters() {
    const areas = data.categories || [];
    filters.innerHTML = '<button type="button" class="is-active" data-area="all" aria-pressed="true">All tutorials</button>' +
      areas.map(function (area) {
        return '<button type="button" data-area="' + escapeHtml(area) + '" aria-pressed="false">' + escapeHtml(area) + '</button>';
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
    grid.querySelectorAll(".tutorial-card").forEach(function (card) {
      const areaMatch = area === "all" || card.getAttribute("data-area") === area;
      const searchMatch = !query || (card.getAttribute("data-search") || "").includes(query) ||
        (card.textContent || "").toLowerCase().includes(query);
      const show = areaMatch && searchMatch;
      card.hidden = !show;
      if (show) visible += 1;
    });
    count.textContent = visible + " of " + (data.tutorials || []).length + " tutorials";
    empty.hidden = visible !== 0;
  }

  function openDeepLink() {
    const id = decodeURIComponent((window.location.hash || "").replace(/^#/, ""));
    if (!id) return;
    const target = document.getElementById(id);
    if (target && target.tagName.toLowerCase() === "details") {
      target.open = true;
      window.setTimeout(function () { target.scrollIntoView({ behavior: "smooth", block: "start" }); }, 50);
    }
  }

  async function copyCode(button) {
    const code = document.getElementById(button.getAttribute("data-copy-code"));
    if (!code) return;
    const previous = button.textContent;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code.textContent);
      } else {
        const area = document.createElement("textarea");
        area.value = code.textContent;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const success = document.execCommand("copy");
        area.remove();
        if (!success) throw new Error("Clipboard unavailable");
      }
      button.textContent = "Copied";
    } catch (error) {
      button.textContent = "Select code";
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
    window.setTimeout(function () { button.textContent = previous; }, 1800);
  }

  async function init() {
    if (!data || !Array.isArray(data.tutorials)) {
      grid.innerHTML = '<p class="tutorial-empty">Tutorial content could not be loaded. Please refresh the page.</p>';
      return;
    }
    try {
      const response = await fetch("data/tools.json", { cache: "no-cache" });
      if (response.ok) catalogue = await response.json();
    } catch (error) {
      catalogue = [];
    }

    renderCoreTools();
    renderFilters();
    grid.innerHTML = data.tutorials.map(renderTutorial).join("");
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
    grid.addEventListener("click", function (event) {
      const button = event.target.closest("[data-copy-code]");
      if (button) {
        event.preventDefault();
        event.stopPropagation();
        copyCode(button);
      }
    });
    grid.addEventListener("toggle", function (event) {
      if (event.target && event.target.matches("details.tutorial-card") && event.target.open) {
        const id = event.target.id;
        if (id) history.replaceState(null, "", "#" + id);
      }
    }, true);
    window.addEventListener("hashchange", openDeepLink);
    openDeepLink();
  }

  init();
})();
