const controls = [
  { id: "unit_tests", label: "Unit + integration test suite passes", category: "Quality", weight: 12, critical: true },
  { id: "sast", label: "SAST scan clean", category: "Security", weight: 14, critical: true },
  { id: "dast", label: "DAST scan clean", category: "Security", weight: 12, critical: true },
  { id: "dependencies", label: "Dependency vulnerability threshold met", category: "Security", weight: 10, critical: true },
  { id: "sbom", label: "SBOM generated + archived", category: "Compliance", weight: 8, critical: false },
  { id: "iac", label: "Infrastructure-as-code policy checks passed", category: "Platform", weight: 10, critical: true },
  { id: "rollback", label: "Rollback playbook validated", category: "Operations", weight: 12, critical: true },
  { id: "observability", label: "Monitoring + alert thresholds configured", category: "Operations", weight: 10, critical: false },
  { id: "approvals", label: "Change approvals captured", category: "Governance", weight: 12, critical: false }
];

let latestDecisionSummary = "";
let latestDecisionJson = null;

function persistGateArtifact(summary, decisionJson) {
  try {
    localStorage.setItem(
      "m21_devsecops_gate_latest",
      JSON.stringify({
        summary,
        decisionJson,
        savedAt: new Date().toISOString()
      })
    );
  } catch {
    // Ignore localStorage failures in restricted environments.
  }
}

function renderControls() {
  const body = document.getElementById("controlsBody");
  body.innerHTML = controls
    .map(
      (control) => `
      <tr>
        <td>${control.label}</td>
        <td>${control.category}</td>
        <td>${control.weight}</td>
        <td>${control.critical ? "Yes" : "No"}</td>
        <td><input type="checkbox" data-control-id="${control.id}" /></td>
        <td><input type="text" data-evidence-id="${control.id}" placeholder="Ticket, report, or URL" /></td>
      </tr>
    `
    )
    .join("");
}

function gatherState() {
  return controls.map((control) => {
    const passed = document.querySelector(`[data-control-id="${control.id}"]`).checked;
    const evidence = document.querySelector(`[data-evidence-id="${control.id}"]`).value.trim();

    return {
      ...control,
      passed,
      evidence,
      hasEvidence: evidence.length > 0
    };
  });
}

function scoreGate() {
  const state = gatherState();
  const totalWeight = state.reduce((sum, control) => sum + control.weight, 0);
  const passedWeight = state
    .filter((control) => control.passed)
    .reduce((sum, control) => sum + control.weight, 0);
  const score = Math.round((passedWeight / totalWeight) * 100);

  const criticalFailures = state.filter((control) => control.critical && !control.passed);
  const missingEvidence = state.filter((control) => control.passed && !control.hasEvidence);
  const openItems = state.filter((control) => !control.passed);

  let decision = "GO";
  let badgeClass = "status-pass";

  if (criticalFailures.length) {
    decision = "NO-GO";
    badgeClass = "status-fail";
  } else if (score < 85 || missingEvidence.length > 0) {
    decision = "CONDITIONAL GO";
    badgeClass = "status-warn";
  }

  const releaseCandidate = document.getElementById("releaseCandidateInput").value.trim();
  const environment = document.getElementById("environmentSelect").value;
  const deployDate = document.getElementById("deployDateInput").value || "Not specified";

  latestDecisionSummary = [
    `Release Candidate: ${releaseCandidate}`,
    `Environment: ${environment}`,
    `Target Deploy Date: ${deployDate}`,
    `Decision: ${decision}`,
    `Score: ${score}%`,
    `Critical Failures: ${criticalFailures.length}`,
    `Open Controls: ${openItems.length}`,
    `Missing Evidence on Passed Controls: ${missingEvidence.length}`
  ].join("\n");

  latestDecisionJson = {
    releaseCandidate,
    environment,
    deployDate,
    decision,
    score,
    evaluatedAt: new Date().toISOString(),
    criticalFailures: criticalFailures.map((item) => item.label),
    missingEvidence: missingEvidence.map((item) => item.label),
    controls: state
  };

  persistGateArtifact(latestDecisionSummary, latestDecisionJson);

  document.getElementById("gateStatusOutput").innerHTML = `
    <p><span class="status-pill ${badgeClass}">${decision}</span></p>
    <p><strong>Score:</strong> ${score}%</p>
    <p><strong>Critical failures:</strong> ${criticalFailures.length}</p>
    <p><strong>Missing evidence:</strong> ${missingEvidence.length}</p>
    <pre>${latestDecisionSummary}</pre>
  `;

  const actionItemsOutput = document.getElementById("actionItemsOutput");
  const itemLines = [
    ...criticalFailures.map((item) => `Critical: close ${item.label}`),
    ...missingEvidence.map((item) => `Evidence missing: attach proof for ${item.label}`),
    ...openItems
      .filter((item) => !item.critical)
      .map((item) => `Optional improvement: complete ${item.label}`)
  ];

  actionItemsOutput.innerHTML = itemLines.length
    ? `<ul>${itemLines.map((line) => `<li>${line}</li>`).join("")}</ul>`
    : '<span class="status-pill status-pass">No blocking action items.</span>';
}

function copyDecision() {
  if (!latestDecisionSummary) return;
  navigator.clipboard.writeText(latestDecisionSummary).catch(() => {
    window.prompt("Copy decision summary manually:", latestDecisionSummary);
  });
}

function downloadDecision() {
  if (!latestDecisionJson) return;
  const blob = new Blob([JSON.stringify(latestDecisionJson, null, 2)], {
    type: "application/json;charset=utf-8"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "release-gate-decision.json";
  link.click();
  URL.revokeObjectURL(url);
}

function init() {
  renderControls();
  document.getElementById("scoreBtn").addEventListener("click", scoreGate);
  document.getElementById("copyDecisionBtn").addEventListener("click", copyDecision);
  document.getElementById("downloadDecisionBtn").addEventListener("click", downloadDecision);
  scoreGate();
}

init();
