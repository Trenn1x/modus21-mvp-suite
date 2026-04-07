const { roles } = window.M21;

const appLinks = [
  { id: "intake", label: "Work Intake Prioritizer", url: "./mvp-intake-prioritizer.html" },
  { id: "binder", label: "Delivery Dossier Builder", url: "./mvp-mission-binder.html" },
  { id: "cockpit", label: "AI/ML Delivery Readiness Cockpit", url: "./mvp-aiml-cockpit.html" },
  { id: "ai", label: "AI Requirements Forge", url: "./mvp-ai-forge.html" },
  { id: "data", label: "Data Reliability Console", url: "./mvp-data-console.html" },
  { id: "gate", label: "DevSecOps Release Gate", url: "./mvp-devsecops-gate.html" }
];

let currentSubject = "";
let currentBody = "";

function copyText(text) {
  if (!text) return;
  navigator.clipboard.writeText(text).catch(() => {
    window.prompt("Copy text manually:", text);
  });
}

function renderRoleOptions() {
  const roleSelect = document.getElementById("roleSelect");
  roleSelect.innerHTML = roles
    .map((role) => `<option value="${role.id}">${role.title} (${role.lane})</option>`)
    .join("");
}

function renderAppCheckboxes() {
  const container = document.getElementById("appCheckboxes");
  container.innerHTML = appLinks
    .map(
      (app, index) => `
      <label class="chip" style="cursor:pointer;">
        <input type="checkbox" data-app-id="${app.id}" ${index < 4 ? "checked" : ""} /> ${app.label}
      </label>
    `
    )
    .join("");
}

function selectedAppLinks() {
  const checkedIds = [...document.querySelectorAll("[data-app-id]:checked")].map(
    (el) => el.dataset.appId
  );

  return appLinks.filter((app) => checkedIds.includes(app.id));
}

function buildBrief(role, audience, windowLabel, progress, wins, risks, asks, apps) {
  const appSection = apps.length
    ? apps.map((app) => `- ${app.label}: ${app.url}`).join("\n")
    : "- (No toolkit references selected)";

  return `Audience: ${audience}
Delivery lane: ${role.title} (${role.lane})
Update window: ${windowLabel}
Progress: ${progress}%

What shipped:
${wins}

Current risks:
${risks}

Decisions / support needed:
${asks}

Reference artifacts:
${appSection}`;
}

function buildSnapshot(progress, risks, asks) {
  const riskLine = risks.split(/\n|\./).find((line) => line.trim()) || "No current risks listed.";
  const askLine = asks.split(/\n|\./).find((line) => line.trim()) || "No explicit asks listed.";
  return `Progress ${progress}% | Risk: ${riskLine.trim()} | Ask: ${askLine.trim()}`;
}

function updateOutputs() {
  const roleId = document.getElementById("roleSelect").value;
  const role = roles.find((item) => item.id === roleId) ?? roles[0];
  const audience = document.getElementById("audienceSelect").value;
  const windowLabel = document.getElementById("windowSelect").value;
  const progress = Math.max(0, Math.min(100, Number(document.getElementById("progressInput").value || 0)));
  const wins = document.getElementById("winsInput").value.trim();
  const risks = document.getElementById("risksInput").value.trim();
  const asks = document.getElementById("asksInput").value.trim();
  const apps = selectedAppLinks();

  currentSubject = `${windowLabel} Delivery Update | ${role.title} | ${progress}% complete`;
  currentBody = buildBrief(role, audience, windowLabel, progress, wins, risks, asks, apps);
  const actionNote = buildSnapshot(progress, risks, asks);

  document.getElementById("subjectOutput").textContent = currentSubject;
  document.getElementById("bodyOutput").textContent = currentBody;
  document.getElementById("atsOutput").textContent = actionNote;
}

function init() {
  renderRoleOptions();
  renderAppCheckboxes();
  updateOutputs();

  document.getElementById("generatePitchBtn").addEventListener("click", updateOutputs);
  document.getElementById("copySubjectBtn").addEventListener("click", () => copyText(currentSubject));
  document.getElementById("copyBodyBtn").addEventListener("click", () => copyText(currentBody));

  [
    "roleSelect",
    "audienceSelect",
    "windowSelect",
    "progressInput",
    "winsInput",
    "risksInput",
    "asksInput"
  ].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateOutputs);
  });

  document.getElementById("appCheckboxes").addEventListener("change", updateOutputs);
}

init();
