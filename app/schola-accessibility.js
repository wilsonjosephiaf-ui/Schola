(function () {
  "use strict";
  const labels = {
    dashboard: "Dashboard",
    subjects: "Subjects",
    quiz: "Practice questions",
    mock: "Mock examinations",
    revision: "Revision centre",
    gradeA: "Grade A preparation",
    planner: "Study planner",
    flashcards: "Flashcards",
    notes: "My revision notes",
    resources: "Learning resources",
    cloud: "Cloud synchronisation",
    about: "About Schola"
  };
  function updateNavigation() {
    document.querySelectorAll(".navbtn").forEach(button => {
      const view = button.dataset.view;
      const label = labels[view];
      if (!label) return;
      button.setAttribute("aria-label", label);
      button.setAttribute("title", label);
      if (button.classList.contains("active")) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
  }
  const nav = document.querySelector("nav");
  if (nav) nav.setAttribute("aria-label", "Primary navigation");
  updateNavigation();
  if (nav && typeof MutationObserver === "function") {
    const observer = new MutationObserver(updateNavigation);
    observer.observe(nav, { subtree: true, attributes: true, attributeFilter: ["class"] });
  }

  // Keep the current navigation item announced after existing showView wrappers run.
  const originalShowView = window.showView;
  if (typeof originalShowView === "function" && !window.__scholaAccessibleNavigation) {
    window.showView = function (view) {
      const result = originalShowView.apply(this, arguments);
      updateNavigation();
      return result;
    };
    window.__scholaAccessibleNavigation = true;
  }

  const inputLabels = {
    search: "Search subjects and topics",
    noteSubject: "Subject for personal revision notes",
    notesArea: "Personal revision notes",
    scholaBackupFile: "Choose a Schola progress backup JSON file"
  };
  for (const [id, label] of Object.entries(inputLabels)) {
    const element = document.getElementById(id);
    if (element && !element.getAttribute("aria-label")) element.setAttribute("aria-label", label);
  }
})();
