let rankedItems = [];

function defaults() {
  return {
    impact: IntakeCore.clampMetric(document.getElementById("defaultImpact").value, 7),
    urgency: IntakeCore.clampMetric(document.getElementById("defaultUrgency").value, 6),
    effort: IntakeCore.clampMetric(document.getElementById("defaultEffort").value, 5),
    risk: IntakeCore.clampMetric(document.getElementById("defaultRisk").value, 6),
    confidence: IntakeCore.clampMetric(document.getElementById("defaultConfidence").value, 7)
  };
}

function renderSummary(summary) {
  const target = document.getElementById("intakeSummaryOutput");
  target.innerHTML = `
    <article class="metric"><span>Total Items</span><strong>${summary.total}</strong></article>
    <article class="metric"><span>Average Score</span><strong>${summary.averageScore}</strong></article>
    <article class="metric"><span>Sprint 1 Count</span><strong>${summary.sprintOneCount}</strong></article>
    <article class="metric"><span>High Priority</span><strong>${summary.highPriorityCount}</strong></article>
  `;
}

function renderTable(items) {
  const body = document.getElementById("intakeTableBody");

  if (!items.length) {
    body.innerHTML = `<tr><td colspan="9">No items parsed. Add at least one backlog line.</td></tr>`;
    return;
  }

  body.innerHTML = items
    .map(
      (item) => `
      <tr>
        <td>${item.rank}</td>
        <td>${item.name}</td>
        <td>${item.impact}</td>
        <td>${item.urgency}</td>
        <td>${item.risk}</td>
        <td>${item.confidence}</td>
        <td>${item.effort}</td>
        <td>${item.score}</td>
        <td>${item.sprint}</td>
      </tr>
    `
    )
    .join("");
}

function analyze() {
  const text = document.getElementById("intakeInput").value;
  const parsed = IntakeCore.parseBacklog(text, defaults());
  rankedItems = IntakeCore.scoreBacklog(parsed);

  renderSummary(IntakeCore.summarize(rankedItems));
  renderTable(rankedItems);
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function loadSample() {
  document.getElementById("intakeInput").value = `Contain privileged API surface | impact=9 | urgency=9 | effort=4 | risk=9 | confidence=8
Fix stale data reconciliation workflow | impact=8 | urgency=8 | effort=3 | risk=8 | confidence=9
Add model quality regression gate | impact=9 | urgency=7 | effort=6 | risk=8 | confidence=7
Increase log signal for incident forensics | impact=7 | urgency=6 | effort=4 | risk=7 | confidence=8
Optimize case feed query latency | impact=7 | urgency=7 | effort=5 | risk=6 | confidence=7`;
  analyze();
}

function init() {
  document.getElementById("analyzeIntakeBtn").addEventListener("click", analyze);
  document.getElementById("loadIntakeSampleBtn").addEventListener("click", loadSample);

  document.getElementById("downloadIntakeCsvBtn").addEventListener("click", () => {
    downloadFile("ranked-intake.csv", IntakeCore.toCsv(rankedItems), "text/csv;charset=utf-8");
  });

  document.getElementById("downloadIntakeJsonBtn").addEventListener("click", () => {
    downloadFile(
      "ranked-intake.json",
      JSON.stringify({ generatedAt: new Date().toISOString(), items: rankedItems }, null, 2),
      "application/json;charset=utf-8"
    );
  });

  ["defaultImpact", "defaultUrgency", "defaultEffort", "defaultRisk", "defaultConfidence"].forEach(
    (id) => {
      document.getElementById(id).addEventListener("input", analyze);
    }
  );

  analyze();
}

init();
