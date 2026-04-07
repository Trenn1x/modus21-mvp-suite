(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BinderCore = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  const PLAN_TEMPLATES = {
    "30-60-90 Plan": [
      "Days 1-30: baseline system constraints, produce requirement and risk artifacts, stand up release controls.",
      "Days 31-60: close highest blockers, run controlled rollout, instrument operational metrics.",
      "Days 61-90: harden reliability, automate evidence reporting, and expand production coverage."
    ],
    "First 8 Weeks": [
      "Weeks 1-2: requirements distillation + acceptance baseline.",
      "Weeks 3-4: pipeline and evaluation controls with incident pathways.",
      "Weeks 5-8: deployment gates, reliability tuning, and stakeholder review cadence."
    ],
    "Quarter 1": [
      "Month 1: architecture decisions, risk controls, and quality baselines.",
      "Month 2: iterative feature shipping with telemetry and guardrails.",
      "Month 3: production hardening, runbook validation, and performance optimization."
    ]
  };

  function getExecutionPlan(windowLabel) {
    return PLAN_TEMPLATES[windowLabel] || PLAN_TEMPLATES["30-60-90 Plan"];
  }

  function buildBinderMarkdown(payload) {
    const brief = payload.brief || [];
    const expectations = payload.expectations || [];
    const mapping = payload.mapping || [];

    const aiForgeSection = payload.artifacts?.aiForge?.markdown || "No AI Forge artifact saved yet.";
    const cockpitSection = payload.artifacts?.cockpit?.markdown || "No AI/ML cockpit artifact saved yet.";
    const gateSection = payload.artifacts?.gate?.summary || "No DevSecOps gate artifact saved yet.";

    return `# Modus21 Delivery Dossier\n\n## Team Context\n- Team/Program: ${payload.teamName}\n- Delivery Lane: ${payload.roleTitle} (${payload.roleId})\n- Generated: ${payload.generatedAt}\n\n## Business Context\n${payload.context}\n\n## Lane Expectations\n${expectations.map((item) => `- ${item}`).join("\n")}\n\n## Toolkit-to-Lane Mapping\n${mapping
      .map((item) => `- ${item.app}: ${item.value}`)
      .join("\n")}\n\n## ${payload.windowLabel}\n${brief.map((item) => `- ${item}`).join("\n")}\n\n## AI Forge Artifact\n${aiForgeSection}\n\n## AI/ML Cockpit Artifact\n${cockpitSection}\n\n## DevSecOps Gate Artifact\n${gateSection}\n`;
  }

  return {
    PLAN_TEMPLATES,
    getExecutionPlan,
    buildBinderMarkdown
  };
});
