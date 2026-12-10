(function () {
  "use strict";

  const tools = window.ScholaDataTools;
  if (!tools) throw new Error("Schola data-safety module did not load.");

  const status = (message, kind) => {
    const node = document.getElementById("scholaLocalBackupStatus");
    if (node) {
      node.textContent = message;
      node.className = "cloud-status " + (kind || "");
    }
  };

  // Keep storage failures visible instead of silently losing a student's work.
  if (typeof store !== "undefined" && !store.__scholaSafeSetInstalled) {
    const originalSet = store.set.bind(store);
    store.set = function (key, value) {
      try {
        originalSet(key, value);
        return true;
      } catch (error) {
        console.error("Schola could not save local progress:", error);
        const message = "Schola could not save this change. Your device storage may be full or unavailable. Export a backup and free storage before continuing.";
        status(message, "error");
        window.alert(message);
        return false;
      }
    };
    Object.defineProperty(store, "__scholaSafeSetInstalled", { value: true });
  }

  window.exportScholaBackup = function () {
    try {
      const payload = tools.createBackup(window.localStorage);
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const date = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = "Schola-progress-backup-" + date + ".json";
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      status("Progress backup created. Keep the downloaded JSON file somewhere safe.", "good");
    } catch (error) {
      status(error.message || "Schola could not create the progress backup.", "error");
    }
  };

  window.importScholaBackup = async function (event) {
    const input = event && event.target;
    const file = input && input.files && input.files[0];
    if (!file) return;
    try {
      if (file.size > tools.MAX_BACKUP_BYTES) {
        throw new Error("The selected file is larger than the 10 MB safety limit.");
      }
      const text = await file.text();
      const payload = tools.validateBackup(JSON.parse(text));
      const count = Object.keys(payload.data).length;
      if (!window.confirm(
        "Import " + count + " Schola progress item(s)? This merges completed-topic checklists and replaces matching saved notes, planner entries and other matching items with the backup values."
      )) return;

      const result = tools.restoreBackup(window.localStorage, payload);
      window.localStorage.setItem("schola_local_updated_at", String(Date.now()));
      if (typeof scholaCloudLocalChange === "function") scholaCloudLocalChange();

      if (typeof window.renderDashboard === "function") window.renderDashboard();
      if (typeof window.renderSubjects === "function") window.renderSubjects();
      if (typeof window.renderGradeA === "function") window.renderGradeA();
      if (typeof window.renderPlanner === "function") window.renderPlanner();
      if (typeof window.renderRevisionCentre === "function") window.renderRevisionCentre();

      status("Backup imported successfully. " + result.imported + " item(s) restored; completed-topic checklists were merged.", "good");
    } catch (error) {
      status(error && error.message ? error.message : "The selected backup could not be imported.", "error");
    } finally {
      if (input) input.value = "";
    }
  };
})();
