(function () {
  "use strict";

  const tabs = Array.from(document.querySelectorAll("[data-tutorial-tab]"));
  if (!tabs.length) return;

  const panels = new Map(tabs.map(tab => [
    tab.dataset.tutorialTab,
    document.getElementById(tab.dataset.tutorialTab)
  ]));

  function activate(panelId, updateAddress) {
    tabs.forEach(tab => {
      const active = tab.dataset.tutorialTab === panelId;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
      tab.tabIndex = active ? 0 : -1;
    });

    panels.forEach((panel, id) => {
      if (panel) panel.hidden = id !== panelId;
    });

    if (updateAddress) {
      const hash = panelId === "tutorial-playbooks-panel" ? "#research-playbooks" : "";
      history.replaceState(null, "", location.pathname + location.search + hash);
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activate(tab.dataset.tutorialTab, true));
    tab.addEventListener("keydown", event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next = tabs[(index + direction + tabs.length) % tabs.length];
      activate(next.dataset.tutorialTab, true);
      next.focus();
    });
  });

  const requestedPanel = location.hash === "#research-playbooks"
    ? "tutorial-playbooks-panel"
    : "tutorial-tools-panel";
  activate(requestedPanel, false);

  if (requestedPanel === "tutorial-playbooks-panel") {
    requestAnimationFrame(() => {
      const panel = panels.get(requestedPanel);
      if (panel) panel.scrollIntoView({ block: "start" });
    });
  }
})();
