const sampleCsv = `record,system,owner,latency_ms,last_sync_min,status
DACM-1001,MCTIMS,ops.alpha,188,22,healthy
DACM-1002,GCSS,ops.beta,248,39,healthy
DACM-1003,MCTIMS,,315,51,review
DACM-1004,MESF,ops.charlie,1679,330,risk
DACM-1004,MESF,ops.charlie,1679,330,risk
DACM-1005,LOGCOP,ops.delta,205,28,healthy
DACM-1006,MCTIMS,ops.echo,-5,6,risk
DACM-1007,GCSS,ops.foxtrot,421,84,review`;

let dataset = { headers: [], rows: [] };
let flaggedRows = [];

function parseCsvRow(line) {
  const values = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      values.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  values.push(current.trim());
  return values;
}

function parseCsv(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { headers: [], rows: [] };
  }

  const headers = parseCsvRow(lines[0]);
  const rows = lines.slice(1).map((line) => {
    const parts = parseCsvRow(line);
    const row = {};
    headers.forEach((header, index) => {
      row[header] = parts[index] ?? "";
    });
    return row;
  });

  return { headers, rows };
}

function toNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function isNumericColumn(rows, column) {
  const values = rows.map((row) => row[column]).filter((value) => value !== "");
  if (!values.length) return false;
  return values.every((value) => toNumber(value) !== null);
}

function mean(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function stdDev(values) {
  if (values.length < 2) return 0;
  const avg = mean(values);
  const variance = values.reduce((sum, value) => sum + (value - avg) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

function profileColumns(headers, rows) {
  return headers.map((column) => {
    const values = rows.map((row) => row[column]);
    const missing = values.filter((value) => value === "").length;
    const unique = new Set(values.filter((value) => value !== "")).size;
    const numeric = isNumericColumn(rows, column);
    return {
      column,
      missingPct: rows.length ? Math.round((missing / rows.length) * 100) : 0,
      unique,
      numeric
    };
  });
}

function detectIssues(headers, rows, keyColumn) {
  const issues = [];
  const duplicates = new Set();
  const seen = new Set();
  const numericColumns = headers.filter((column) => isNumericColumn(rows, column));
  const numericStats = {};

  numericColumns.forEach((column) => {
    const values = rows
      .map((row) => toNumber(row[column]))
      .filter((value) => value !== null);
    numericStats[column] = { avg: mean(values), std: stdDev(values) };
  });

  rows.forEach((row, index) => {
    const rowIssues = [];
    const rowKey = row[keyColumn];

    if (!rowKey) {
      rowIssues.push(`Missing key (${keyColumn})`);
    } else if (seen.has(rowKey)) {
      rowIssues.push(`Duplicate key ${rowKey}`);
      duplicates.add(rowKey);
    } else {
      seen.add(rowKey);
    }

    headers.forEach((column) => {
      if (row[column] === "") {
        rowIssues.push(`Missing ${column}`);
      }
    });

    numericColumns.forEach((column) => {
      const value = toNumber(row[column]);
      if (value === null) return;

      const { avg, std } = numericStats[column];
      const z = std === 0 ? 0 : Math.abs((value - avg) / std);
      if (z >= 2.5) {
        rowIssues.push(`Outlier in ${column} (z=${z.toFixed(2)})`);
      }
      if (column.includes("latency") && value < 0) {
        rowIssues.push(`Invalid negative latency (${value})`);
      }
      if (column.includes("sync") && value > 240) {
        rowIssues.push(`Stale sync (${value} min)`);
      }
    });

    if (rowIssues.length) {
      issues.push({ index, row, reasons: rowIssues });
    }
  });

  return { issues, duplicateCount: duplicates.size };
}

function renderProfile(profile) {
  const body = document.getElementById("profileBody");
  body.innerHTML = profile
    .map(
      (column) => `
      <tr>
        <td>${column.column}</td>
        <td>${column.missingPct}%</td>
        <td>${column.unique}</td>
        <td>${column.numeric ? "Yes" : "No"}</td>
      </tr>
    `
    )
    .join("");
}

function renderSummary(rows, profile, issueData) {
  const completenessAvg =
    profile.length > 0
      ? Math.round(
          profile.reduce((acc, col) => acc + (100 - col.missingPct), 0) / profile.length
        )
      : 0;

  const summary = document.getElementById("summaryMetrics");
  summary.innerHTML = `
    <article class="metric"><span>Rows</span><strong>${rows.length}</strong></article>
    <article class="metric"><span>Columns</span><strong>${profile.length}</strong></article>
    <article class="metric"><span>Completeness</span><strong>${completenessAvg}%</strong></article>
    <article class="metric"><span>Flagged Rows</span><strong>${issueData.issues.length}</strong></article>
    <article class="metric"><span>Duplicate Keys</span><strong>${issueData.duplicateCount}</strong></article>
  `;
}

function renderIssues(issueData) {
  const issuesOutput = document.getElementById("issuesOutput");
  if (!issueData.issues.length) {
    issuesOutput.innerHTML = '<span class="status-pill status-pass">No major issues detected</span>';
    return;
  }

  const items = issueData.issues
    .slice(0, 12)
    .map((issue) => `<li>Row ${issue.index + 2}: ${issue.reasons.join("; ")}</li>`)
    .join("");

  issuesOutput.innerHTML = `
    <span class="status-pill status-warn">${issueData.issues.length} issues found</span>
    <ul>${items}</ul>
  `;
}

function renderFlagged(headers, issues) {
  const flaggedHeader = document.getElementById("flaggedHeader");
  const flaggedBody = document.getElementById("flaggedBody");

  flaggedHeader.innerHTML = `${headers.map((header) => `<th>${header}</th>`).join("")}<th>Reasons</th>`;

  flaggedBody.innerHTML = issues
    .map(
      (issue) => `
      <tr class="warn-row">
        ${headers.map((header) => `<td>${issue.row[header] || ""}</td>`).join("")}
        <td>${issue.reasons.join(" | ")}</td>
      </tr>
    `
    )
    .join("");
}

function updateKeyColumnOptions(headers) {
  const select = document.getElementById("keyColumnSelect");
  select.innerHTML = headers.map((header) => `<option value="${header}">${header}</option>`).join("");
}

function loadCsvText(text) {
  document.getElementById("csvInput").value = text;
  dataset = parseCsv(text);
  if (!dataset.headers.length) return;
  updateKeyColumnOptions(dataset.headers);
}

function runAudit() {
  dataset = parseCsv(document.getElementById("csvInput").value);
  if (!dataset.headers.length) {
    return;
  }

  const keyColumn = document.getElementById("keyColumnSelect").value || dataset.headers[0];
  const profile = profileColumns(dataset.headers, dataset.rows);
  const issueData = detectIssues(dataset.headers, dataset.rows, keyColumn);

  flaggedRows = issueData.issues;

  renderProfile(profile);
  renderSummary(dataset.rows, profile, issueData);
  renderIssues(issueData);
  renderFlagged(dataset.headers, issueData.issues);
}

function csvFromRows(headers, rows) {
  const quote = (value) => {
    const str = String(value ?? "");
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [headers.join(",")];
  rows.forEach((row) => {
    lines.push(headers.map((header) => quote(row[header])).join(","));
  });
  return lines.join("\n");
}

function exportCleanCsv() {
  if (!dataset.headers.length || !dataset.rows.length) return;

  const keyColumn = document.getElementById("keyColumnSelect").value || dataset.headers[0];
  const seen = new Set();
  const cleaned = dataset.rows.filter((row) => {
    const key = row[keyColumn];
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const csv = csvFromRows(dataset.headers, cleaned);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "cleaned-data.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function init() {
  document.getElementById("loadSampleBtn").addEventListener("click", () => {
    loadCsvText(sampleCsv);
    runAudit();
  });

  document.getElementById("runAuditBtn").addEventListener("click", runAudit);
  document.getElementById("exportCleanBtn").addEventListener("click", exportCleanCsv);

  document.getElementById("csvUpload").addEventListener("change", (event) => {
    const [file] = event.target.files;
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      loadCsvText(String(reader.result || ""));
      runAudit();
    };
    reader.readAsText(file);
  });

  loadCsvText(sampleCsv);
  runAudit();
}

init();
