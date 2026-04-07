(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.IntakeCore = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  const KEYS = ["impact", "urgency", "effort", "risk", "confidence"];

  function clampMetric(value, fallback = 5) {
    const num = Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.max(1, Math.min(10, Math.round(num)));
  }

  function parseLine(line, defaults) {
    const trimmed = line.trim();
    if (!trimmed) return null;

    const parts = trimmed.split("|").map((part) => part.trim()).filter(Boolean);
    const name = parts[0] || "Untitled work item";

    const parsed = {
      name,
      impact: defaults.impact,
      urgency: defaults.urgency,
      effort: defaults.effort,
      risk: defaults.risk,
      confidence: defaults.confidence
    };

    parts.slice(1).forEach((part) => {
      const [rawKey, rawValue] = part.split("=").map((token) => token.trim());
      if (!rawKey || !rawValue) return;

      const key = rawKey.toLowerCase();
      if (!KEYS.includes(key)) return;
      parsed[key] = clampMetric(rawValue, defaults[key]);
    });

    return parsed;
  }

  function parseBacklog(text, defaults) {
    return text
      .split(/\r?\n/)
      .map((line) => parseLine(line, defaults))
      .filter(Boolean);
  }

  function scoreItem(item) {
    const weightedValue = item.impact * 4 + item.urgency * 3 + item.risk * 3;
    const confidenceFactor = item.confidence / 10;
    const score = Number(((weightedValue * confidenceFactor) / Math.max(item.effort, 1)).toFixed(2));
    return score;
  }

  function scoreBacklog(items) {
    const scored = items.map((item) => ({
      ...item,
      score: scoreItem(item)
    }));

    return scored
      .sort((a, b) => b.score - a.score)
      .map((item, index) => ({
        ...item,
        rank: index + 1,
        sprint: index < 5 ? "Sprint 1" : index < 10 ? "Sprint 2" : "Backlog"
      }));
  }

  function summarize(scored) {
    if (!scored.length) {
      return {
        total: 0,
        averageScore: 0,
        sprintOneCount: 0,
        highPriorityCount: 0
      };
    }

    const averageScore =
      Math.round((scored.reduce((sum, item) => sum + item.score, 0) / scored.length) * 100) / 100;

    return {
      total: scored.length,
      averageScore,
      sprintOneCount: scored.filter((item) => item.sprint === "Sprint 1").length,
      highPriorityCount: scored.filter((item) => item.score >= 15).length
    };
  }

  function toCsv(scored) {
    const headers = ["rank", "name", "impact", "urgency", "risk", "confidence", "effort", "score", "sprint"];
    const lines = [headers.join(",")];
    scored.forEach((item) => {
      lines.push(
        [
          item.rank,
          quote(item.name),
          item.impact,
          item.urgency,
          item.risk,
          item.confidence,
          item.effort,
          item.score,
          item.sprint
        ].join(",")
      );
    });
    return lines.join("\n");
  }

  function quote(value) {
    const text = String(value ?? "");
    if (/[,"\n]/.test(text)) {
      return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
  }

  return {
    clampMetric,
    parseBacklog,
    scoreItem,
    scoreBacklog,
    summarize,
    toCsv
  };
});
