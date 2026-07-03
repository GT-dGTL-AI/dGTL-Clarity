/* ==========================================================================
   dGTL Clarity — Needs Attention workspace (FR-20, FR-21)
   ========================================================================== */

function renderRequestRow(r, includeAction) {
  const status = computeStatus(r);
  const meta = getStatusMeta(status);
  const actionCell = includeAction
    ? `<td class="mono req-id">${primaryActionLabel(status)}</td>`
    : `<td>${r.resolution ? r.resolution.decision : ""}</td>`;

  return `
    <tr class="clickable" data-open-id="${r.id}">
      <td class="req-id">${r.id}</td>
      <td>${r.type}</td>
      <td class="member-ref">${r.memberRef}</td>
      <td class="mono">${r.documents.length}</td>
      <td class="mono">${formatTimestamp(r.receivedAt)}</td>
      <td><span class="chip chip-${meta.tone}">${meta.label}</span></td>
      ${actionCell}
    </tr>`;
}

function primaryActionLabel(status) {
  if (status === "Ready to Process") return "Approve & Process";
  if (status === "Needs Review") return "Confirm / Escalate";
  if (status === "Needs Information") return "Send to Member";
  return "";
}

function attachRowNav(tbody) {
  tbody.querySelectorAll("[data-open-id]").forEach((row) => {
    row.addEventListener("click", () => {
      window.location.href = `case-details.html?id=${row.getAttribute("data-open-id")}`;
    });
  });
}

function renderAwaitingDecision(requests) {
  const awaiting = requests.filter((r) => r.analysisStatus === "Analyzed" && !r.resolution);
  const tbody = document.getElementById("awaiting-body");
  document.getElementById("awaiting-count").textContent = awaiting.length;

  if (awaiting.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="table-empty">No requests currently awaiting a decision.</td></tr>`;
    return;
  }

  const sorted = [...awaiting].sort((a, b) => new Date(a.receivedAt) - new Date(b.receivedAt));
  tbody.innerHTML = sorted.map((r) => renderRequestRow(r, true)).join("");
  attachRowNav(tbody);
}

function renderResolved(requests) {
  const resolved = requests.filter((r) => !!r.resolution);
  const tbody = document.getElementById("resolved-body");
  document.getElementById("resolved-count").textContent = resolved.length;

  if (resolved.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="table-empty">No resolved requests yet.</td></tr>`;
    return;
  }

  const sorted = [...resolved].sort(
    (a, b) => new Date(b.resolution.timestamp) - new Date(a.resolution.timestamp)
  );
  tbody.innerHTML = sorted.map((r) => renderRequestRow(r, false)).join("");
  attachRowNav(tbody);
}

function initNeedsAttention() {
  const requests = Store.getAll();
  renderAwaitingDecision(requests);
  renderResolved(requests);
}

document.addEventListener("DOMContentLoaded", () => {
  renderSidebar("attention");
  initNeedsAttention();
});

/* Re-render if the page is restored from the browser's back/forward cache,
   so navigating back reflects decisions made on other pages. */
window.addEventListener("pageshow", (e) => {
  if (e.persisted) initNeedsAttention();
});
