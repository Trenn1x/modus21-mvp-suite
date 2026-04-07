const { roles, careersUrl } = window.M21;

const appLinks = [
  { id: "binder", label: "Mission Delivery Binder", url: "./mvp-mission-binder.html" },
  { id: "cockpit", label: "AI/ML Delivery Readiness Cockpit", url: "./mvp-aiml-cockpit.html" },
  { id: "ai", label: "AI Requirements Forge", url: "./mvp-ai-forge.html" },
  { id: "data", label: "Data Reliability Console", url: "./mvp-data-console.html" },
  { id: "gate", label: "DevSecOps Release Gate", url: "./mvp-devsecops-gate.html" },
  { id: "pitch", label: "Role Pitch Builder", url: "./mvp-pitch-builder.html" }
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
    .map((role) => `<option value="${role.id}">${role.title} (${role.id})</option>`)
    .join("");
}

function renderAppCheckboxes() {
  const container = document.getElementById("appCheckboxes");
  container.innerHTML = appLinks
    .map(
      (app, index) => `
      <label class="chip" style="cursor:pointer;">
        <input type="checkbox" data-app-id="${app.id}" ${index < 5 ? "checked" : ""} /> ${app.label}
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

function buildBody(role, strength, location, portfolio, apps) {
  const appSection = apps.length
    ? apps.map((app) => `- ${app.label}: ${app.url}`).join("\n")
    : "- (No app links selected)";

  const portfolioLine = portfolio ? `Portfolio: ${portfolio}\n` : "";

  return `Hi Modus21 Hiring Team,

I am a ${location}-based candidate applying for ${role.title} (Role ID ${role.id}).

My strongest contribution for this role is ${strength}. To make this concrete, I built a Modus21-aligned MVP suite and included direct links to the most relevant apps:
${appSection}

${portfolioLine}Careers listing referenced: ${careersUrl}

Thank you for your consideration,
Thomas Verdier
401-275-3784
tverdier88@gmail.com`;
}

function buildAtsNote(role, strength, apps) {
  const appText = apps.map((app) => app.label).join(", ");
  return `Charleston candidate applying for ${role.title} (${role.id}). Built working MVPs (${appText}) to demonstrate ${strength} and production-minded delivery.`;
}

function updateOutputs() {
  const roleId = document.getElementById("roleSelect").value;
  const role = roles.find((item) => item.id === roleId) ?? roles[0];
  const strength = document.getElementById("strengthInput").value.trim();
  const location = document.getElementById("locationInput").value.trim();
  const portfolio = document.getElementById("portfolioInput").value.trim();
  const apps = selectedAppLinks();

  currentSubject = `Charleston Candidate | ${role.title} (${role.id}) + Working MVP Suite`;
  currentBody = buildBody(role, strength, location, portfolio, apps);
  const atsNote = buildAtsNote(role, strength, apps);

  document.getElementById("subjectOutput").textContent = currentSubject;
  document.getElementById("bodyOutput").textContent = currentBody;
  document.getElementById("atsOutput").textContent = atsNote;

  const mailto = `mailto:careers@modus21.com?subject=${encodeURIComponent(
    currentSubject
  )}&body=${encodeURIComponent(currentBody)}`;
  document.getElementById("mailtoBtn").href = mailto;
}

function init() {
  renderRoleOptions();
  renderAppCheckboxes();
  updateOutputs();

  document.getElementById("generatePitchBtn").addEventListener("click", updateOutputs);
  document.getElementById("copySubjectBtn").addEventListener("click", () => copyText(currentSubject));
  document.getElementById("copyBodyBtn").addEventListener("click", () => copyText(currentBody));

  ["roleSelect", "strengthInput", "locationInput", "portfolioInput"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateOutputs);
  });

  document.getElementById("appCheckboxes").addEventListener("change", updateOutputs);
}

init();
