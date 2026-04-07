const { roles } = window.M21;

const laneExpectations = {
  "lane-ai": [
    "Translate mission goals into implementable AI-assisted workflows.",
    "Enforce evaluation and regression-gate discipline.",
    "Ship full-stack capabilities with observable production outcomes."
  ],
  "lane-systems": [
    "Deliver systems features with strong requirement traceability.",
    "Maintain integration reliability and production triage readiness.",
    "Support release hygiene and risk-managed deployments."
  ],
  "lane-data": [
    "Improve data quality, integrity checks, and pipeline visibility.",
    "Build practical profiling/audit workflows for fast issue isolation.",
    "Enable clean data exports for downstream consumers."
  ],
  "lane-devsecops": [
    "Enforce security controls in release workflows.",
    "Maintain deployment readiness scoring and evidence trails.",
    "Drive rollback and incident response preparedness."
  ]
};

let latestBinderMarkdown = "";
let latestBinderJson = null;

function laneTitleById(laneId) {
  const role = roles.find((item) => item.id === laneId);
  return role ? role.title : `Lane ${laneId}`;
}

function renderRoleOptions() {
  const select = document.getElementById("binderRoleSelect");
  select.innerHTML = roles
    .map((role) => `<option value="${role.id}">${role.title} (${role.lane})</option>`)
    .join("");
  select.value = "lane-ai";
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
      ? `Release Gate: loaded (${new Date(gate.savedAt).toLocaleString()})`
      : "Release Gate: no saved artifact yet"
  ];

  document.getElementById("artifactStatusOutput").innerHTML = `<ul>${statusLines
    .map((line) => `<li>${line}</li>`)
    .join("")}</ul>`;

  return { aiForge, cockpit, gate };
}

function renderRoleMap(laneId) {
  const title = laneTitleById(laneId);
  const expectations = laneExpectations[laneId] || [
    "Clarify requirements and constraints.",
    "Translate risk into concrete delivery controls.",
    "Ship measurable improvements within iterative releases."
  ];

  const mapping = [
    { app: "AI Requirements Forge", value: "Requirements + stories + acceptance criteria" },
    { app: "AI/ML Delivery Readiness Cockpit", value: "Readiness score + blockers + sprint plan" },
    { app: "DevSecOps Release Gate", value: "Go/no-go decision + evidence trail" },
    { app: "Data Reliability Console", value: "Data quality profiling + anomaly detection" },
    { app: "Work Intake Prioritizer", value: "Ordered backlog and sprint recommendations" }
  ];

  document.getElementById("roleMapOutput").innerHTML = `
    <p><strong>${title} (${laneId})</strong></p>
    <p><strong>Execution Expectations:</strong></p>
    <ul>${expectations.map((item) => `<li>${item}</li>`).join("")}</ul>
    <p><strong>Mapped Toolkit Deliverables:</strong></p>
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
  const laneId = document.getElementById("binderRoleSelect").value;
  const teamName = document.getElementById("binderTeamInput").value.trim() || "Delivery Team";
  const windowLabel = document.getElementById("binderWindowSelect").value;
  const context = document.getElementById("binderContextInput").value.trim();

  const { aiForge, cockpit, gate } = pullArtifacts();
  const map = renderRoleMap(laneId);
  const brief = buildExecutionBrief(windowLabel, context);

  latestBinderJson = {
    teamName,
    laneId,
    laneTitle: map.title,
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
    teamName,
    roleId: laneId,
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
    window.prompt("Copy dossier manually:", latestBinderMarkdown);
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
    .addEventListener("click", () => downloadText("delivery-dossier.md", latestBinderMarkdown));
  document
    .getElementById("downloadBinderJsonBtn")
    .addEventListener("click", () => downloadJson("delivery-dossier.json", latestBinderJson));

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
