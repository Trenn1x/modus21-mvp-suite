const test = require("node:test");
const assert = require("node:assert/strict");

const ReadinessCore = require("../readiness-core.js");

test("high readiness snapshot is READY with no blockers", () => {
  const snapshot = {
    requirements: 92,
    data: 88,
    evaluation: 90,
    integration: 84,
    operations: 82,
    security: 86,
    controls: {
      evalSuite: true,
      rollback: true,
      piiAudit: true,
      observability: true,
      humanOverride: true,
      runbook: true
    }
  };

  const score = ReadinessCore.weightedScore(snapshot);
  const blockers = ReadinessCore.findBlockers(snapshot);
  const gate = ReadinessCore.classifyDecision(score, blockers);

  assert.equal(score >= 85, true);
  assert.equal(blockers.length, 0);
  assert.equal(gate.decision, "READY");
});

test("missing critical controls produces HOLD", () => {
  const snapshot = {
    requirements: 90,
    data: 83,
    evaluation: 79,
    integration: 86,
    operations: 80,
    security: 78,
    controls: {
      evalSuite: false,
      rollback: false,
      piiAudit: true,
      observability: true,
      humanOverride: true,
      runbook: true
    }
  };

  const score = ReadinessCore.weightedScore(snapshot);
  const blockers = ReadinessCore.findBlockers(snapshot);
  const gate = ReadinessCore.classifyDecision(score, blockers);

  assert.equal(score > 70, true);
  assert.equal(blockers.length >= 2, true);
  assert.equal(gate.decision, "HOLD");
});

test("medium readiness without blockers yields CONDITIONAL READY", () => {
  const snapshot = {
    requirements: 75,
    data: 72,
    evaluation: 74,
    integration: 70,
    operations: 71,
    security: 73,
    controls: {
      evalSuite: true,
      rollback: true,
      piiAudit: true,
      observability: true,
      humanOverride: true,
      runbook: true
    }
  };

  const score = ReadinessCore.weightedScore(snapshot);
  const blockers = ReadinessCore.findBlockers(snapshot);
  const gate = ReadinessCore.classifyDecision(score, blockers);

  assert.equal(score >= 70 && score < 85, true);
  assert.equal(blockers.length, 0);
  assert.equal(gate.decision, "CONDITIONAL READY");
});
