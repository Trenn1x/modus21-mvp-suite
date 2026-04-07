(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ReadinessCore = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  const WEIGHTS = {
    requirements: 0.2,
    data: 0.2,
    evaluation: 0.2,
    integration: 0.15,
    operations: 0.15,
    security: 0.1
  };

  function clampScore(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return 0;
    return Math.max(0, Math.min(100, Math.round(num)));
  }

  function normalizeSnapshot(input) {
    return {
      requirements: clampScore(input.requirements),
      data: clampScore(input.data),
      evaluation: clampScore(input.evaluation),
      integration: clampScore(input.integration),
      operations: clampScore(input.operations),
      security: clampScore(input.security),
      controls: {
        evalSuite: Boolean(input.controls?.evalSuite),
        rollback: Boolean(input.controls?.rollback),
        piiAudit: Boolean(input.controls?.piiAudit),
        observability: Boolean(input.controls?.observability),
        humanOverride: Boolean(input.controls?.humanOverride),
        runbook: Boolean(input.controls?.runbook)
      }
    };
  }

  function weightedScore(snapshot) {
    const s = normalizeSnapshot(snapshot);
    return clampScore(
      s.requirements * WEIGHTS.requirements +
        s.data * WEIGHTS.data +
        s.evaluation * WEIGHTS.evaluation +
        s.integration * WEIGHTS.integration +
        s.operations * WEIGHTS.operations +
        s.security * WEIGHTS.security
    );
  }

  function findBlockers(snapshot) {
    const s = normalizeSnapshot(snapshot);
    const blockers = [];

    if (!s.controls.evalSuite) {
      blockers.push("Offline evaluation suite is not complete.");
    }
    if (!s.controls.rollback) {
      blockers.push("Rollback/canary strategy is missing.");
    }
    if (!s.controls.piiAudit) {
      blockers.push("PII handling + audit evidence is missing.");
    }

    if (s.data < 55) blockers.push("Data readiness is below minimum threshold (55).");
    if (s.evaluation < 55) blockers.push("Model evaluation maturity is below minimum threshold (55).");
    if (s.security < 50) blockers.push("Security readiness is below minimum threshold (50).");

    return blockers;
  }

  function classifyDecision(score, blockers) {
    if (blockers.length > 0) {
      return { decision: "HOLD", badge: "status-fail" };
    }
    if (score >= 85) {
      return { decision: "READY", badge: "status-pass" };
    }
    if (score >= 70) {
      return { decision: "CONDITIONAL READY", badge: "status-warn" };
    }
    return { decision: "HOLD", badge: "status-fail" };
  }

  function buildRiskRegister(snapshot) {
    const s = normalizeSnapshot(snapshot);
    const risks = [];

    if (s.data < 75) {
      risks.push({
        risk: "Training/serving data drift or poor feature quality",
        probability: "High",
        impact: "High",
        mitigation: "Add data contracts, freshness checks, and drift alerts before launch."
      });
    }

    if (s.evaluation < 80 || !s.controls.evalSuite) {
      risks.push({
        risk: "Model behavior regresses in production",
        probability: "Medium",
        impact: "High",
        mitigation: "Establish offline eval harness, golden dataset, and release gates for quality metrics."
      });
    }

    if (!s.controls.humanOverride) {
      risks.push({
        risk: "Unsafe autonomous decisions in edge cases",
        probability: "Medium",
        impact: "High",
        mitigation: "Add human-in-the-loop override with escalation workflows."
      });
    }

    if (!s.controls.observability || s.operations < 70) {
      risks.push({
        risk: "Production incidents are detected too late",
        probability: "Medium",
        impact: "Medium",
        mitigation: "Implement alerting, structured logs, and SLO dashboards with on-call ownership."
      });
    }

    if (!s.controls.piiAudit || s.security < 70) {
      risks.push({
        risk: "Compliance and privacy non-conformance",
        probability: "Medium",
        impact: "High",
        mitigation: "Enforce RBAC, data minimization, retention controls, and immutable audit logs."
      });
    }

    if (risks.length === 0) {
      risks.push({
        risk: "Residual launch risk",
        probability: "Low",
        impact: "Low",
        mitigation: "Keep weekly risk review and release gate checks in place."
      });
    }

    return risks;
  }

  function buildSprintPlan(snapshot) {
    const s = normalizeSnapshot(snapshot);
    const plan = [];

    plan.push({
      sprint: "Sprint 1",
      objective: "Close highest launch blockers",
      tasks: [
        s.controls.evalSuite
          ? "Expand evaluation coverage and automate scorecards."
          : "Implement offline evaluation suite with pass/fail thresholds.",
        s.controls.rollback
          ? "Run rollback drill with canary metrics."
          : "Define canary + rollback procedure and validate in staging.",
        s.controls.piiAudit
          ? "Review latest privacy/audit artifacts for release package."
          : "Add PII controls and audit logging evidence package.",
        "Finalize acceptance criteria for top 5 mission workflows."
      ]
    });

    plan.push({
      sprint: "Sprint 2",
      objective: "Operational hardening and mission-fit rollout",
      tasks: [
        s.controls.observability
          ? "Tune alert thresholds from baseline traffic."
          : "Add latency/error dashboards and on-call alerts.",
        s.controls.humanOverride
          ? "Document human escalation runbook with owners."
          : "Implement human override for high-risk decisions.",
        s.controls.runbook
          ? "Run incident table-top using current runbook."
          : "Create incident response runbook and escalation matrix.",
        "Prepare deployment readiness brief for stakeholder review."
      ]
    });

    return plan;
  }

  function summarizeSnapshot(snapshot) {
    const s = normalizeSnapshot(snapshot);
    return [
      { label: "Requirements", value: s.requirements },
      { label: "Data", value: s.data },
      { label: "Evaluation", value: s.evaluation },
      { label: "Integration", value: s.integration },
      { label: "Operations", value: s.operations },
      { label: "Security", value: s.security }
    ];
  }

  function buildMarkdownPack(meta, snapshot) {
    const score = weightedScore(snapshot);
    const blockers = findBlockers(snapshot);
    const gate = classifyDecision(score, blockers);
    const risks = buildRiskRegister(snapshot);
    const plan = buildSprintPlan(snapshot);
    const summary = summarizeSnapshot(snapshot)
      .map((item) => `- ${item.label}: ${item.value}`)
      .join("\n");

    const blockerLines = blockers.length
      ? blockers.map((item) => `- ${item}`).join("\n")
      : "- No hard blockers detected.";

    const riskLines = risks
      .map(
        (risk) =>
          `- ${risk.risk} | P=${risk.probability} | I=${risk.impact} | Mitigation=${risk.mitigation}`
      )
      .join("\n");

    const sprintLines = plan
      .map(
        (sprint) =>
          `### ${sprint.sprint}: ${sprint.objective}\n${sprint.tasks
            .map((task) => `- ${task}`)
            .join("\n")}`
      )
      .join("\n\n");

    return `# Modus21 AI/ML Delivery Readiness Pack\n\n## Target Role\n- Role: ${meta.roleTitle} (${meta.roleId})\n- Candidate: ${meta.candidateName}\n- Generated: ${meta.generatedAt}\n\n## Mission Objective\n${meta.missionObjective}\n\n## Readiness Summary\n- Score: ${score}\n- Gate: ${gate.decision}\n\n${summary}\n\n## Blockers\n${blockerLines}\n\n## Risk Register\n${riskLines}\n\n## Two-Sprint Plan\n${sprintLines}\n`;
  }

  return {
    WEIGHTS,
    clampScore,
    normalizeSnapshot,
    weightedScore,
    findBlockers,
    classifyDecision,
    buildRiskRegister,
    buildSprintPlan,
    summarizeSnapshot,
    buildMarkdownPack
  };
});
