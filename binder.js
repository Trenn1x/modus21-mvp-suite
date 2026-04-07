const { roles } = window.M21;

const roleExpectations = {
  "5000128": [
    "Translate mission goals into implementable AI-enabled workflows.",
    "Establish model evaluation and regression gate discipline.",
    "Ship full-stack features with measurable operations outcomes."
  ],
  "5000124": [
    "Deliver systems features with strong requirement traceability.",
    "Maintain integration reliability and production triage readiness.",
    "Support release hygiene and risk-managed deployments."
  ],
  "5000135": [
    "Improve data quality, integrity checks, and pipeline visibility.",
    "Build practical profiling/audit workflows for fast issue isolation.",
    "Enable clean data exports for downstream consumers."
  ],
  "5000148": [
    "Enforce security controls in release workflows.",
    "Maintain deployment readiness scoring and evidence trails.",
    "Drive rollback and incident response preparedness."
  ]
};

let latestBinderMarkdown = "";
let latestBinderJson = null;

function roleTitleById(roleId) {
  const role = roles.find((item) => item.id === roleId);
  return role ? role.title : `Role ${roleId}`;
}

function renderRoleOptions() {
  const select = document.getElementById("binderRoleSelect");
  const prioritized = [...roles].sort((a, b) => {
    const score = (role) => (role.id === "5000128" ? 0 : role.status === "Current" ? 1 : 2);
    const sA = score(a);
    const sB = score(b);
    if (sA !== sB) return sA - sB;
    return a.title.localeCompare(b.title);
  });

  select.innerHTML = prioritized
    .map((role) => `<option value="${role.id}">${role.title} (${role.id})</option>`)
    .join("");

  select.value = "5000128";
}

function readStorage(key) {
  try {
    const value = localStorage.getItem(key);
    if (!value) return null;
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function pullArtifacts() {
  const aiForge = readStorage("m21_ai_forge_latest");
  const cockpit = readStorage("m21_aiml_cockpit_latest");
  const gate = readStorage("m21_devsecops_gate_latest");

  const statusLines = [
    aiForge
      ? `AI Forge: loaded (${new Date(aiForge.savedAt).toLocaleString()})`
      : "AI Forge: no saved artifact yet",
    cockpit
      ? `AI/ML Cockpit: loaded (${new Date(cockpit.savedAt).toLocaleString()})`
      : "AI/ML Cockpit: no saved artifact yet",
    gate
      ? `DevSecOps Gate: loaded (${new Date(gate.savedAt).toLocaleString()})`
      : "DevSecOps Gate: no saved artifact yet"
  ];

  document.getElementById("artifactStatusOutput").innerHTML = `<ul>${statusLines
    .map((line) => `<li>${line}</li>`)
    .join("")}</ul>`;

  return { aiForge, cockpit, gate };
}

function renderRoleMap(roleId) {
  const title = roleTitleById(roleId);
  const expectations = roleExpectations[roleId] || [
    "Clarify requirements and constraints.",
    "Translate risk into concrete delivery controls.",
    "Ship measurable improvements within iterative releases."
  ];

  const mapping = [
    { app: "AI Requirements Forge", value: "Requirements + stories + acceptance criteria" },
    { app: "AI/ML Delivery Readiness Cockpit", value: "Readiness score + blockers + sprint plan" },
    { app: "DevSecOps Release Gate", value: "Go/no-go decision + evidence trail" },
    { app: "Data Reliability Console", value: "Data quality profiling + anomaly detection" }
  ];

  document.getElementById("roleMapOutput").innerHTML = `
    <p><strong>${title} (${roleId})</strong></p>
    <p><strong>Execution Expectations:</strong></p>
    <ul>${expectations.map((item) => `<li>${item}</li>`).join("")}</ul>
    <p><strong>Mapped MVP Deliverables:</strong></p>
    <ul>${mapping.map((item) => `<li>${item.app}: ${item.value}</li>`).join("")}</ul>
  `;

  return { title, expectations, mapping };
}

function buildExecutionBrief(windowLabel, context) {
  const selected = BinderCore.getExecutionPlan(windowLabel);

  document.getElementById("executionOutput").innerHTML = `
    <p><strong>Context:</strong> ${context}</p>
    <p><strong>${windowLabel}</strong></p>
    <ol>${selected.map((item) => `<li>${item}</li>`).join("")}</ol>
  `;

  return selected;
}

function buildBinderPack() {
  const roleId = document.getElementById("binderRoleSelect").value;
  const candidate = document.getElementById("binderCandidateInput").value.trim() || "Candidate";
  const windowLabel = document.getElementById("binderWindowSelect").value;
  const context = document.getElementById("binderContextInput").value.trim();

  const { aiForge, cockpit, gate } = pullArtifacts();
  const map = renderRoleMap(roleId);
  const brief = buildExecutionBrief(windowLabel, context);

  latestBinderJson = {
    candidate,
    roleId,
    roleTitle: map.title,
    generatedAt: new Date().toISOString(),
    context,
    window: windowLabel,
    expectations: map.expectations,
    mapping: map.mapping,
    brief,
    artifacts: {
      aiForge,
      cockpit,
      gate
    }
  };

  latestBinderMarkdown = BinderCore.buildBinderMarkdown({
    candidate,
    roleId,
    roleTitle: map.title,
    generatedAt: latestBinderJson.generatedAt,
    context,
    windowLabel,
    expectations: map.expectations,
    mapping: map.mapping,
    brief,
    artifacts: {
      aiForge,
      cockpit,
      gate
    }
  });

  document.getElementById("binderPreviewOutput").innerHTML = `<pre>${latestBinderMarkdown}</pre>`;
}

function copyBinder() {
  if (!latestBinderMarkdown) return;
  navigator.clipboard.writeText(latestBinderMarkdown).catch(() => {
    window.prompt("Copy binder pack manually:", latestBinderMarkdown);
  });
}

function downloadText(filename, content) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function downloadJson(filename, value) {
  const blob = new Blob([JSON.stringify(value, null, 2)], {
    type: "application/json;charset=utf-8"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function init() {
  renderRoleOptions();
  pullArtifacts();
  renderRoleMap(document.getElementById("binderRoleSelect").value);
  buildExecutionBrief(
    document.getElementById("binderWindowSelect").value,
    document.getElementById("binderContextInput").value
  );

  document.getElementById("pullArtifactsBtn").addEventListener("click", pullArtifacts);
  document.getElementById("buildBinderBtn").addEventListener("click", buildBinderPack);
  document.getElementById("copyBinderBtn").addEventListener("click", copyBinder);
  document
    .getElementById("downloadBinderBtn")
    .addEventListener("click", () => downloadText("mission-delivery-binder.md", latestBinderMarkdown));
  document
    .getElementById("downloadBinderJsonBtn")
    .addEventListener("click", () => downloadJson("mission-delivery-binder.json", latestBinderJson));

  document.getElementById("binderRoleSelect").addEventListener("change", () => {
    renderRoleMap(document.getElementById("binderRoleSelect").value);
  });

  document.getElementById("binderWindowSelect").addEventListener("change", () => {
    buildExecutionBrief(
      document.getElementById("binderWindowSelect").value,
      document.getElementById("binderContextInput").value
    );
  });

  document.getElementById("binderContextInput").addEventListener("input", () => {
    buildExecutionBrief(
      document.getElementById("binderWindowSelect").value,
      document.getElementById("binderContextInput").value
    );
  });

  buildBinderPack();
}

init();
