(function () {
  "use strict";

  const data = window.CHEMISFREE_TUTORIAL_DATA;
  const practical = window.CHEMISFREE_TUTORIAL_PRACTICAL || {};
  const params = new URLSearchParams(window.location.search);
  const tutorialId = params.get("id");

  function escapeHtml(value) {
    return String(value === undefined || value === null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }

  function safeUrl(value) {
    if (!value) return "";
    try {
      const url = new URL(String(value), window.location.href);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch (error) {
      return "";
    }
  }

  function getToolName(tutorial) {
    const prefix = String(tutorial.title || "").split(":")[0].trim();
    return prefix || tutorial.toolId || "Tool";
  }

  function renderList(items, className) {
    return '<ul class="' + className + '">' + (items || []).map(function (item) {
      return "<li>" + escapeHtml(item) + "</li>";
    }).join("") + "</ul>";
  }

  function renderStep(step, index, details) {
    const actions = details && Array.isArray(details.actions) ? details.actions : [];
    const actionHtml = actions.length
      ? '<div class="guide-step-actions"><p class="guide-block-label">DO THIS</p>' + renderList(actions, "guide-action-list") + "</div>"
      : "";
    const expectedHtml = details && details.expected
      ? '<div class="guide-step-check"><span class="guide-block-label">CHECKPOINT</span><p>' + escapeHtml(details.expected) + "</p></div>"
      : "";
    return '<li class="guide-step" id="guide-step-' + (index + 1) + '">' +
      '<div class="guide-step-number">' + String(index + 1).padStart(2, "0") + "</div>" +
      '<div class="guide-step-main"><h3>' + escapeHtml(step.title || ("Step " + (index + 1))) + "</h3>" +
      (step.text ? '<p class="guide-step-context">' + escapeHtml(step.text) + "</p>" : "") +
      actionHtml + expectedHtml + "</div></li>";
  }

  function renderCode(code, index) {
    const codeId = "guide-code-" + index;
    const language = code.lang ? " · " + escapeHtml(code.lang.toUpperCase()) : "";
    return '<section class="tutorial-code-block guide-code-block"><div class="tutorial-code-head"><span>' +
      escapeHtml(code.title || "Example") + language +
      '</span><button type="button" class="tutorial-copy-button" data-copy-code="' + codeId + '">Copy</button></div>' +
      '<pre><code id="' + codeId + '">' + escapeHtml(code.code || "") + "</code></pre>" +
      (code.note ? '<p class="tutorial-code-note">' + escapeHtml(code.note) + "</p>" : "") +
      "</section>";
  }

  function renderResource(item) {
    const url = safeUrl(item.url);
    return url ? '<a href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer">' +
      escapeHtml(item.title || "Open resource") + ' <span aria-hidden="true">↗</span></a>' : "";
  }

  function renderTutorial(tutorial) {
    const toolName = getToolName(tutorial);
    const steps = tutorial.steps || [];
    const guidePractical = practical[tutorial.id] || [];
    const codes = tutorial.codes || [];
    const tips = tutorial.tips || [];
    const resources = (tutorial.links || []).map(renderResource).filter(Boolean);
    const index = data.tutorials.findIndex(function (item) { return item.id === tutorial.id; });
    const previous = index > 0 ? data.tutorials[index - 1] : null;
    const next = index >= 0 && index < data.tutorials.length - 1 ? data.tutorials[index + 1] : null;

    document.title = toolName + " tutorial — ChemIsFree";
    document.querySelector('meta[name="description"]').setAttribute("content",
      "Step-by-step " + toolName + " tutorial for " + (tutorial.subsection || tutorial.area) + " on ChemIsFree.");

    document.getElementById("guide-category").textContent = tutorial.area || "Tutorial";
    document.getElementById("guide-subsection").textContent = tutorial.subsection || "PRACTICAL TUTORIAL";
    document.getElementById("guide-title").textContent = tutorial.title || toolName;
    document.getElementById("guide-summary").textContent = tutorial.summary || "";
    document.getElementById("guide-intro").textContent = tutorial.intro || "";
    document.getElementById("guide-meta").innerHTML =
      '<span>' + escapeHtml(tutorial.level || "Beginner") + "</span>" +
      '<span>' + escapeHtml(tutorial.duration || "20 min") + "</span>" +
      '<span>' + steps.length + " practical steps</span>";

    document.getElementById("guide-prerequisite-list").innerHTML = (tutorial.prerequisites || []).map(function (item) {
      return "<li>" + escapeHtml(item) + "</li>";
    }).join("");

    document.getElementById("guide-steps").innerHTML = steps.map(function (step, stepIndex) {
      return renderStep(step, stepIndex, guidePractical[stepIndex]);
    }).join("");

    if (codes.length) {
      const section = document.getElementById("guide-examples");
      section.hidden = false;
      document.getElementById("guide-codes").innerHTML = codes.map(renderCode).join("");
    }

    if (tips.length) {
      const section = document.getElementById("guide-pitfalls");
      section.hidden = false;
      document.getElementById("guide-tips").innerHTML = tips.map(function (item) {
        return "<li>" + escapeHtml(item) + "</li>";
      }).join("");
    }

    if (resources.length) {
      document.getElementById("guide-resources-list").innerHTML = resources.join("");
    } else {
      document.getElementById("guide-resources").hidden = true;
    }

    const toc = [
      { id: "guide-overview", label: "What you will do" },
      { id: "guide-prerequisites", label: "What you need" },
      { id: "guide-workflow", label: "Step-by-step workflow" }
    ];
    if (codes.length) toc.push({ id: "guide-examples", label: "Commands and examples" });
    if (tips.length) toc.push({ id: "guide-pitfalls", label: "Common pitfalls" });
    if (resources.length) toc.push({ id: "guide-resources", label: "Official resources" });
    document.getElementById("guide-toc").innerHTML = toc.map(function (item) {
      return '<a href="#' + item.id + '">' + escapeHtml(item.label) + "</a>";
    }).join("");

    const profile = document.getElementById("guide-tool-links");
    profile.innerHTML = (tutorial.toolId
      ? '<p class="guide-sidebar-label">RELATED TOOL</p>' +
        '<a class="guide-profile-link" href="tool.html?id=' + encodeURIComponent(tutorial.toolId) + '">' +
        escapeHtml(toolName) + '<span aria-hidden="true">↗</span></a>'
      : "") + '<a class="guide-back-link" href="tutorials.html">← All tutorials</a>';

    if (previous) {
      const previousLink = document.getElementById("guide-prev");
      previousLink.hidden = false;
      previousLink.href = "tutorial.html?id=" + encodeURIComponent(previous.id);
      previousLink.innerHTML = "<span>PREVIOUS GUIDE</span><strong>← " + escapeHtml(getToolName(previous)) + "</strong>";
    }
    if (next) {
      const nextLink = document.getElementById("guide-next");
      nextLink.hidden = false;
      nextLink.href = "tutorial.html?id=" + encodeURIComponent(next.id);
      nextLink.innerHTML = "<span>NEXT GUIDE</span><strong>" + escapeHtml(getToolName(next)) + " →</strong>";
    }
  }

  function showNotFound() {
    document.title = "Tutorial not found — ChemIsFree";
    document.getElementById("guide-title").textContent = "Tutorial not found";
    document.getElementById("guide-summary").textContent = "This guide may have moved or the link may be incomplete.";
    document.getElementById("guide-intro").innerHTML =
      'Choose a guide from the <a href="tutorials.html">tutorial library</a>.';
    ["guide-prerequisites", "guide-workflow", "guide-examples", "guide-pitfalls", "guide-resources"].forEach(function (id) {
      document.getElementById(id).hidden = true;
    });
    document.getElementById("guide-toc").innerHTML = "";
    document.getElementById("guide-tool-links").innerHTML = '<a class="guide-back-link" href="tutorials.html">← All tutorials</a>';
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

  document.addEventListener("click", function (event) {
    const button = event.target.closest("[data-copy-code]");
    if (button) {
      event.preventDefault();
      copyCode(button);
    }
  });

  if (!data || !Array.isArray(data.tutorials)) {
    showNotFound();
    return;
  }
  const tutorial = data.tutorials.find(function (item) { return item.id === tutorialId; });
  if (!tutorial) {
    showNotFound();
    return;
  }
  renderTutorial(tutorial);
})();