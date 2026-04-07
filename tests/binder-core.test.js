const test = require("node:test");
const assert = require("node:assert/strict");

const BinderCore = require("../binder-core.js");

test("getExecutionPlan returns requested template when present", () => {
  const plan = BinderCore.getExecutionPlan("First 8 Weeks");
  assert.equal(Array.isArray(plan), true);
  assert.equal(plan.length, 3);
  assert.equal(plan[0].startsWith("Weeks 1-2"), true);
});

test("getExecutionPlan falls back to 30-60-90 plan", () => {
  const plan = BinderCore.getExecutionPlan("Unknown Window");
  assert.equal(Array.isArray(plan), true);
  assert.equal(plan[0].startsWith("Days 1-30"), true);
});

test("buildBinderMarkdown includes key sections", () => {
  const markdown = BinderCore.buildBinderMarkdown({
    candidate: "Thomas Verdier",
    roleId: "5000128",
    roleTitle: "AI/ML Full Stack Engineer",
    generatedAt: "2026-04-07T18:00:00.000Z",
    context: "Mission context",
    windowLabel: "30-60-90 Plan",
    expectations: ["Expectation A"],
    mapping: [{ app: "AI Forge", value: "Requirements" }],
    brief: ["Step A", "Step B"],
    artifacts: {
      aiForge: { markdown: "AI FORGE ARTIFACT" },
      cockpit: { markdown: "COCKPIT ARTIFACT" },
      gate: { summary: "GATE ARTIFACT" }
    }
  });

  assert.match(markdown, /Modus21 Mission Delivery Binder/);
  assert.match(markdown, /AI FORGE ARTIFACT/);
  assert.match(markdown, /COCKPIT ARTIFACT/);
  assert.match(markdown, /GATE ARTIFACT/);
});
