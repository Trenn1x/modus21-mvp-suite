const test = require("node:test");
const assert = require("node:assert/strict");

const IntakeCore = require("../intake-core.js");

test("parseBacklog applies defaults and explicit metrics", () => {
  const parsed = IntakeCore.parseBacklog(
    "Task A | impact=9 | urgency=8\nTask B",
    { impact: 6, urgency: 5, effort: 4, risk: 7, confidence: 8 }
  );

  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].impact, 9);
  assert.equal(parsed[0].urgency, 8);
  assert.equal(parsed[0].effort, 4);
  assert.equal(parsed[1].impact, 6);
  assert.equal(parsed[1].risk, 7);
});

test("scoreBacklog sorts higher value item first", () => {
  const parsed = [
    { name: "Low", impact: 6, urgency: 5, effort: 8, risk: 5, confidence: 6 },
    { name: "High", impact: 9, urgency: 8, effort: 3, risk: 8, confidence: 8 }
  ];

  const scored = IntakeCore.scoreBacklog(parsed);

  assert.equal(scored[0].name, "High");
  assert.equal(scored[0].rank, 1);
  assert.equal(scored[1].rank, 2);
});

test("summarize returns zero metrics for empty input", () => {
  const summary = IntakeCore.summarize([]);
  assert.equal(summary.total, 0);
  assert.equal(summary.averageScore, 0);
  assert.equal(summary.sprintOneCount, 0);
  assert.equal(summary.highPriorityCount, 0);
});
