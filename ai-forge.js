const riskPatterns = [
  {
    key: "Security",
    regex: /(security|auth|credential|sensitive|classified|pii|compliance)/i,
    probability: "Medium",
    impact: "High",
    mitigation: "Add RBAC, encryption at rest/in transit, and audit logging from sprint 1."
  },
  {
    key: "Data Quality",
    regex: /(data|sync|etl|quality|schema|integrat)/i,
    probability: "High",
    impact: "High",
    mitigation: "Define validation contracts and build data-quality gates in CI."
  },
  {
    key: "Performance",
    regex: /(latency|throughput|real[- ]?time|sla|dashboard)/i,
    probability: "Medium",
    impact: "Medium",
    mitigation: "Set SLOs, profile early, and include performance tests in release gate."
  },
  {
    key: "Migration",
    regex: /(legacy|modernize|migration|replace)/i,
    probability: "High",
    impact: "Medium",
    mitigation: "Use phased cutover with rollback criteria and dual-run validation."
  }
];

function splitSentences(text) {
  return text
    .split(/[.\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 8);
}

function categorize(sentence) {
  const lower = sentence.toLowerCase();
  if (/(security|auth|sensitive|classified|pii|compliance)/.test(lower)) return "Security";
  if (/(data|etl|sync|dashboard|report|visibility)/.test(lower)) return "Data/Reporting";
  if (/(latency|sla|time|speed|throughput)/.test(lower)) return "Performance";
  if (/(integrat|system|workflow|api|service)/.test(lower)) return "Integration";
  return "Functional";
}

function estimateEffort(sentence) {
  const len = sentence.length;
  if (len < 70) return "S";
  if (len < 130) return "M";
  return "L";
}

function detectRisks(text) {
  const hits = riskPatterns.filter((pattern) => pattern.regex.test(text));
  if (!hits.length) {
    return [
      {
        key: "Scope Drift",
        probability: "Medium",
        impact: "Medium",
        mitigation: "Use baseline acceptance criteria and weekly scope control."
      }
    ];
  }
  return hits;
}

function renderBreakdown(sentences, priority, horizon) {
  const breakdownOutput = document.getElementById("breakdownOutput");
  const list = sentences
    .map(
      (sentence, index) =>
        `<li><strong>R${index + 1}</strong> [${categorize(sentence)}] - ${sentence}</li>`
    )
    .join("");

  breakdownOutput.innerHTML = `
    <p><strong>Priority:</strong> ${priority}</p>
    <p><strong>Time Horizon:</strong> ${horizon}</p>
    <ul>${list || "<li>No requirements detected.</li>"}</ul>
  `;
}

function renderStories(sentences, persona) {
  const storiesOutput = document.getElementById("storiesOutput");
  const stories = sentences.slice(0, 5).map((sentence, index) => {
    const effort = estimateEffort(sentence);
    return `
      <li>
        <strong>Story ${index + 1} (${effort})</strong><br />
        As a ${persona}, I need ${sentence.toLowerCase()}, so that mission outcomes improve.<br />
        <em>Acceptance:</em> measurable outcome defined, audit trail captured, fallback documented.
      </li>
    `;
  });

  storiesOutput.innerHTML = `<ol>${stories.join("")}</ol>`;
}

function renderRiskMatrix(risks) {
  const body = document.getElementById("riskTableBody");
  body.innerHTML = risks
    .map(
      (risk) => `
      <tr>
        <td>${risk.key}</td>
        <td>${risk.probability}</td>
        <td>${risk.impact}</td>
        <td>${risk.mitigation}</td>
      </tr>
    `
    )
    .join("");
}

function buildMarkdown(sentences, persona, priority, horizon, risks) {
  const breakdown = sentences
    .map((sentence, index) => `- R${index + 1} [${categorize(sentence)}]: ${sentence}`)
    .join("\n");

  const stories = sentences
    .slice(0, 5)
    .map(
      (sentence, index) =>
        `- Story ${index + 1} (${estimateEffort(sentence)}): As a ${persona}, I need ${sentence.toLowerCase()}, so that mission outcomes improve.`
    )
    .join("\n");

  const riskLines = risks
    .map((risk) => `- ${risk.key}: P=${risk.probability}, I=${risk.impact}, mitigation=${risk.mitigation}`)
    .join("\n");

  return `# AI Requirements Forge Output\n\n## Context\n- Priority: ${priority}\n- Time horizon: ${horizon}\n- Persona: ${persona}\n\n## Requirement Breakdown\n${breakdown}\n\n## User Stories\n${stories}\n\n## Risk Matrix\n${riskLines}\n`;
}

function copyText(value) {
  navigator.clipboard.writeText(value).catch(() => {
    // Clipboard may fail in some local contexts; fallback prompt keeps utility.
    window.prompt("Copy output manually:", value);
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

let currentMarkdown = "";

function persistArtifact(markdown, meta) {
  try {
    localStorage.setItem(
      "m21_ai_forge_latest",
      JSON.stringify({
        markdown,
        meta,
        savedAt: new Date().toISOString()
      })
    );
  } catch {
    // Ignore localStorage failures in restricted environments.
  }
}

function generateAll() {
  const text = document.getElementById("requirementsInput").value.trim();
  const persona = document.getElementById("personaSelect").value;
  const priority = document.getElementById("prioritySelect").value;
  const horizon = document.getElementById("horizonSelect").value;

  if (!text) {
    return;
  }

  const sentences = splitSentences(text);
  const risks = detectRisks(text);

  renderBreakdown(sentences, priority, horizon);
  renderStories(sentences, persona);
  renderRiskMatrix(risks);

  currentMarkdown = buildMarkdown(sentences, persona, priority, horizon, risks);
  persistArtifact(currentMarkdown, { persona, priority, horizon, sourceLength: text.length });
}

function init() {
  document.getElementById("generateBtn").addEventListener("click", generateAll);
  document
    .getElementById("copyMarkdownBtn")
    .addEventListener("click", () => copyText(currentMarkdown));
  document
    .getElementById("downloadMarkdownBtn")
    .addEventListener("click", () => downloadText("ai-requirements-forge-output.md", currentMarkdown));

  generateAll();
}

init();
