const { roles, careersUrl, checkedDate } = window.M21;

function buildLaneOptions() {
  const laneFilter = document.getElementById("laneFilter");
  const lanes = ["All", ...new Set(roles.map((role) => role.lane))];
  laneFilter.innerHTML = lanes
    .map((lane) => `<option value="${lane}">${lane}</option>`)
    .join("");
}

function roleMatches(role, text, lane) {
  const query = text.toLowerCase().trim();
  const textMatch =
    !query || role.title.toLowerCase().includes(query) || role.id.toLowerCase().includes(query);
  const laneMatch = lane === "All" || role.lane === lane;
  return textMatch && laneMatch;
}

function renderRoles() {
  const roleSearch = document.getElementById("roleSearch").value;
  const laneFilter = document.getElementById("laneFilter").value;
  const roleGrid = document.getElementById("roleGrid");

  const filtered = roles
    .filter((role) => roleMatches(role, roleSearch, laneFilter))
    .sort((a, b) => {
      const statusA = a.status === "Current" ? 0 : 1;
      const statusB = b.status === "Current" ? 0 : 1;
      if (statusA !== statusB) return statusA - statusB;
      return a.title.localeCompare(b.title);
    });

  roleGrid.innerHTML = filtered
    .map(
      (role) => `
      <article class="role-card">
        <h4>${role.title}</h4>
        <p>Role ID: ${role.id} | Charleston, SC</p>
        <span class="role-chip">${role.lane}</span>
        ${role.status ? `<span class="role-chip ${role.status === "Current" ? "role-chip-current" : "role-chip-prior"}">${role.status}</span>` : ""}
        <p class="role-meta">Career listing checked: ${checkedDate}</p>
        <a class="inline-link" href="${careersUrl}" target="_blank" rel="noopener noreferrer">View on careers page</a>
      </article>
    `
    )
    .join("");

  if (!filtered.length) {
    roleGrid.innerHTML = '<p class="empty-state">No roles match the current filter.</p>';
  }
}

function init() {
  buildLaneOptions();
  renderRoles();

  const careersLink = document.getElementById("careersLink");
  careersLink.href = careersUrl;

  document.getElementById("roleSearch").addEventListener("input", renderRoles);
  document.getElementById("laneFilter").addEventListener("change", renderRoles);
}

init();
