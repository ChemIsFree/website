(function () {
  "use strict";

  function detailsBlock(label, className) {
    const details = document.createElement("details");
    details.className = className || "workflow-compact-details";
    const summary = document.createElement("summary");
    summary.textContent = label;
    details.appendChild(summary);
    return details;
  }

  function compactStep(card) {
    if (card.dataset.compact === "true") return;
    card.dataset.compact = "true";

    const main = card.querySelector(".workflow-step-main");
    const aside = card.querySelector(".workflow-step-aside");
    if (!main || !aside) return;

    const advanced = detailsBlock("More guidance · quality checks · expected outputs", "workflow-compact-details workflow-advanced-guidance");
    const context = main.querySelector(".workflow-context-note");
    if (context) advanced.appendChild(context);

    const list = main.querySelector(".workflow-step-list");
    if (list && list.children.length > 3) {
      const remaining = document.createElement("ol");
      remaining.className = list.className;
      remaining.start = 4;
      Array.from(list.children).slice(3).forEach(function (item) { remaining.appendChild(item); });
      const fullSteps = detailsBlock("Show remaining actions", "workflow-compact-details workflow-more-actions");
      fullSteps.appendChild(remaining);
      list.after(fullSteps);
    }

    ["workflow-tip-list", "workflow-output-list"].forEach(function (className) {
      const listNode = main.querySelector("." + className);
      if (!listNode) return;
      const heading = listNode.previousElementSibling;
      if (heading && heading.matches(".workflow-subheading")) advanced.appendChild(heading);
      advanced.appendChild(listNode);
    });

    const code = main.querySelector(".workflow-code-card");
    if (code) advanced.appendChild(code);

    if (advanced.children.length > 1) main.appendChild(advanced);

    const cards = Array.from(aside.querySelectorAll(".workflow-tool-card"));
    cards.forEach(function (toolCard) {
      const install = toolCard.querySelector(".workflow-tool-install");
      const download = toolCard.querySelector(".workflow-tool-download");
      const catalist = toolCard.querySelector(".workflow-catalist-download");
      if (install || download || catalist) {
        const setup = detailsBlock("Setup notes", "workflow-compact-details workflow-tool-setup");
        [install, download, catalist].forEach(function (node) {
          if (node) setup.appendChild(node);
        });
        toolCard.appendChild(setup);
      }
    });

    if (cards.length > 1) {
      const alternatives = detailsBlock("Other recommended tools (" + (cards.length - 1) + ")", "workflow-compact-details workflow-alternatives");
      cards.slice(1).forEach(function (toolCard) { alternatives.appendChild(toolCard); });
      aside.querySelector(".workflow-tools").appendChild(alternatives);
    }

    const quickStart = aside.querySelector(".workflow-quick-start");
    if (quickStart) {
      const start = detailsBlock("Suggested starting point", "workflow-compact-details workflow-start-note");
      start.appendChild(quickStart);
      aside.appendChild(start);
    }

    const inputNote = main.querySelector(".workflow-input-note");
    if (inputNote) inputNote.classList.add("workflow-compact-input");
  }

  function scan(root) {
    if (root.matches && root.matches(".workflow-step-card")) compactStep(root);
    if (root.querySelectorAll) root.querySelectorAll(".workflow-step-card").forEach(compactStep);
  }

  const results = document.getElementById("workflow-results");
  if (!results) return;
  const observer = new MutationObserver(function () { scan(results); });
  observer.observe(results, { childList: true, subtree: true });
  scan(results);
})();