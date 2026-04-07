const roleTitles = {
  "lane-ai": "AI/ML Mission Automation",
  "lane-systems": "Systems Modernization",
  "lane-data": "Data Reliability Engineering",
  "lane-devsecops": "Secure Delivery and Release Controls"
};

const scoreFields = [
  {
    key: "requirements",
    label: "Requirements clarity",
    value: 82,
    hint: "Are mission outcomes and acceptance criteria concrete?"
  },
  { key: "data", label: "Data readiness", value: 74, hint: "Coverage, quality, and freshness." },
  {
    key: "evaluation",
    label: "Evaluation maturity",
    value: 66,
    hint: "Offline eval datasets, metrics, and regression tests."
  },
  {
    key: "integration",
    label: "Integration readiness",
    value: 78,
    hint: "APIs, workflow wiring, and fallback handling."
  },
  { key: "operations", label: "Operations readiness", value: 71, hint: "Monitoring and incident ownership." },
  { key: "security", label: "Security readiness", value: 68, hint: "Access controls and auditability." }
];

const controlFields = [
  { key: "evalSuite", label: "Offline evaluation suite complete", checked: true },
  { key: "rollback", label: "Canary + rollback plan validated", checked: false },
  { key: "piiAudit", label: "PII controls + audit evidence captured", checked: true },
  { key: "observability", label: "Dashboards and alerts in place", checked: true },
  { key: "humanOverride", label: "Human-in-the-loop override implemented", checked: false },
  { key: "runbook", label: "Incident response runbook reviewed", checked: false }
];

let latestPack = "";
let latestJson = null;

function persistCockpitArtifact(markdown, payload) {
  try {
    localStorage.setItem(
      "m21_aiml_cockpit_latest",
      JSON.stringify({
        markdown,
        payload,
        savedAt: new Date().toISOString()
      })
    );
  } catch {
    // Ignore localStorage failures in restricted environments.
  }
}

function renderInputs() {
  const scoreGrid = document.getElementById("scoreGrid");
  scoreGrid.innerHTML = scoreFields
    .map(
      (field) => `
      <label class="metric-input">
        <span>${field.label}</span>
        <input type="range" min="0" max="100" value="${field.value}" data-score-key="${field.key}" />
        <div class="metric-row">
          <output data-score-out="${field.key}">${field.value}</output>
          <small>${field.hint}</small>
        </div>
      </label>
    `
    )
    .join("");

  const controlsGrid = document.getElementById("controlsGrid");
  controlsGrid.innerHTML = controlFields
    .map(
      (field) => `
      <label class="control-item">
        <input type="checkbox" data-control-key="${field.key}" ${field.checked ? "checked" : ""} />
        <span>${field.label}</span>
      </label>
    `
    )
    .join("");
}

function gatherSnapshot() {
  const snapshot = {
    controls: {}
  };

  scoreFields.forEach((field) => {
    const value = Number(document.querySelector(`[data-score-key="${field.key}"]`).value);
    snapshot[field.key] = value;
  });

  controlFields.forEach((field) => {
    snapshot.controls[field.key] = Boolean(
      document.querySelector(`[data-control-key="${field.key}"]`).checked
    );
  });

  return snapshot;
}

function renderDecision(score, gate, summary) {
  const summaryHtml = summary
    .map(
      (item) => `
      <article class="metric">
        <span>${item.label}</span>
        <strong>${item.value}</strong>
      </article>
    `
    )
    .join("");

  document.getElementById("decisionOutput").innerHTML = `
    <p><span class="status-pill ${gate.badge}">${gate.decision}</span></p>
    <p><strong>Weighted Readiness Score:</strong> ${score}</p>
    <div class="results-grid">${summaryHtml}</div>
  `;
}

function renderBlockers(blockers, stage) {
  if (!blockers.length) {
    document.getElementById("blockerOutput").innerHTML = `
      <span class="status-pill status-pass">No hard blockers detected for ${stage} rollout.</span>
    `;
    return;
  }

  document.getElementById("blockerOutput").innerHTML = `
    <span class="status-pill status-fail">${blockers.length} blocker(s)</span>
    <ul>${blockers.map((item) => `<li>${item}</li>`).join("")}</ul>
  `;
}

function renderPlan(plan) {
  document.getElementById("planOutput").innerHTML = plan
    .map(
      (sprint) => `
      <article class="panel" style="margin-bottom:0.6rem;">
        <h4>${sprint.sprint}</h4>
        <p><strong>Objective:</strong> ${sprint.objective}</p>
        <ul>${sprint.tasks.map((task) => `<li>${task}</li>`).join("")}</ul>
      </article>
    `
    )
    .join("");
}

function renderRisks(risks) {
  document.getElementById("riskOutput").innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Risk</th>
            <th>Probability</th>
            <th>Impact</th>
            <th>Mitigation</th>
          </tr>
        </thead>
        <tbody>
          ${risks
            .map(
              (risk) => `
            <tr>
              <td>${risk.risk}</td>
              <td>${risk.probability}</td>
              <td>${risk.impact}</td>
              <td>${risk.mitigation}</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function buildArtifacts(snapshot) {
  const roleId = document.getElementById("roleSelect").value;
  const roleTitle = roleTitles[roleId] || "Target Role";
  const programName = document.getElementById("programNameInput").value.trim() || "Program";
  const stage = document.getElementById("stageSelect").value;
  const missionObjective = document.getElementById("missionInput").value.trim();

  const score = ReadinessCore.weightedScore(snapshot);
  const blockers = ReadinessCore.findBlockers(snapshot);
  const gate = ReadinessCore.classifyDecision(score, blockers);
  const risks = ReadinessCore.buildRiskRegister(snapshot);
  const plan = ReadinessCore.buildSprintPlan(snapshot);
  const summary = ReadinessCore.summarizeSnapshot(snapshot);

  renderDecision(score, gate, summary);
  renderBlockers(blockers, stage);
  renderPlan(plan);
  renderRisks(risks);

  latestPack = ReadinessCore.buildMarkdownPack(
    {
      roleId,
      roleTitle,
      programName,
      generatedAt: new Date().toISOString(),
      missionObjective: `${missionObjective}\n\nDeployment Stage: ${stage}`
    },
    snapshot
  );

  latestJson = {
    roleId,
    roleTitle,
    stage,
    programName,
    missionObjective,
    score,
    gate: gate.decision,
    blockers,
    summary,
    risks,
    plan,
    generatedAt: new Date().toISOString(),
    snapshot
  };

  persistCockpitArtifact(latestPack, latestJson);
}

function syncScoreOutputs() {
  scoreFields.forEach((field) => {
    const value = document.querySelector(`[data-score-key="${field.key}"]`).value;
    const output = document.querySelector(`[data-score-out="${field.key}"]`);
    output.textContent = value;
  });
}

function copyPack() {
  if (!latestPack) return;
  navigator.clipboard.writeText(latestPack).catch(() => {
    window.prompt("Copy evidence pack manually:", latestPack);
  });
}

function downloadText(filename, content) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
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

function loadStrongSample() {
  const values = {
    requirements: 90,
    data: 84,
    evaluation: 88,
    integration: 83,
    operations: 80,
    security: 85
  };

  const controls = {
    evalSuite: true,
    rollback: true,
    piiAudit: true,
    observability: true,
    humanOverride: true,
    runbook: true
  };

  scoreFields.forEach((field) => {
    document.querySelector(`[data-score-key="${field.key}"]`).value = values[field.key];
  });

  controlFields.forEach((field) => {
    document.querySelector(`[data-control-key="${field.key}"]`).checked = controls[field.key];
  });

  document.getElementById("missionInput").value =
    "Deploy an AI-assisted operator console for request triage, decision recommendations, and case summarization with full audit logs, human override paths, and release-gated model quality checks.";
  document.getElementById("programNameInput").value = "Operational AI Modernization";

  syncScoreOutputs();
  buildArtifacts(gatherSnapshot());
}

function init() {
  renderInputs();
  syncScoreOutputs();
  buildArtifacts(gatherSnapshot());

  document.getElementById("scoreGrid").addEventListener("input", () => {
    syncScoreOutputs();
    buildArtifacts(gatherSnapshot());
  });

  document.getElementById("controlsGrid").addEventListener("change", () => {
    buildArtifacts(gatherSnapshot());
  });

  ["roleSelect", "programNameInput", "stageSelect", "missionInput"].forEach((id) => {
    const eventName = id === "missionInput" ? "input" : "change";
    document.getElementById(id).addEventListener(eventName, () => buildArtifacts(gatherSnapshot()));
  });

  document.getElementById("scoreBtn").addEventListener("click", () => buildArtifacts(gatherSnapshot()));
  document.getElementById("copyPackBtn").addEventListener("click", copyPack);
  document
    .getElementById("downloadPackBtn")
    .addEventListener("click", () => downloadText("aiml-readiness-pack.md", latestPack));
  document
    .getElementById("downloadJsonBtn")
    .addEventListener("click", () => downloadJson("aiml-readiness-pack.json", latestJson));
  document.getElementById("loadSampleBtn").addEventListener("click", loadStrongSample);
}

init();
