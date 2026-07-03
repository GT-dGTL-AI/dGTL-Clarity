/* ==========================================================================
   dGTL Clarity — Dashboard (FR-02, Objective 5: leadership visibility)
   ========================================================================== */

function renderKpis(counts) {
  const el = document.getElementById("kpi-grid");
  el.innerHTML = `
    <div class="kpi-tile tone-neutral">
      <div class="kpi-label">Total Requests</div>
      <div class="kpi-value mono">${counts.total}</div>
      <div class="kpi-foot">All request types, all statuses</div>
    </div>
    <div class="kpi-tile tone-neutral">
      <div class="kpi-label">Pending Analysis</div>
      <div class="kpi-value mono">${counts.pendingAnalysis}</div>
      <div class="kpi-foot">Awaiting classification &amp; checks</div>
    </div>
    <div class="kpi-tile tone-red">
      <div class="kpi-label">Needs Review</div>
      <div class="kpi-value mono">${counts.needsReview}</div>
      <div class="kpi-foot">Findings raised, decision required</div>
    </div>
    <div class="kpi-tile tone-amber">
      <div class="kpi-label">Needs More Information</div>
      <div class="kpi-value mono">${counts.needsInformation}</div>
      <div class="kpi-foot">Checklist incomplete</div>
    </div>
  `;
}

function renderBreakdown(requests) {
  const breakdown = computeTypeBreakdown(requests);
  const max = Math.max(...breakdown.map((b) => b.count), 1);
  const el = document.getElementById("type-breakdown");
  el.innerHTML = breakdown
    .map(
      (b) => `
    <button class="breakdown-row" type="button" data-type="${b.type}" title="View ${b.type} requests in the queue">
      <div class="breakdown-label">${b.type}</div>
      <div class="breakdown-track">
        <div class="breakdown-fill" style="width:${(b.count / max) * 100}%"></div>
      </div>
      <div class="breakdown-count mono">${b.count}</div>
    </button>`
    )
    .join("");

  el.querySelectorAll("[data-type]").forEach((row) => {
    row.addEventListener("click", () => {
      window.location.href = `request-queue.html?type=${encodeURIComponent(row.getAttribute("data-type"))}`;
    });
  });
}

function renderRecentRequests(requests) {
  const recent = [...requests]
    .sort((a, b) => new Date(b.receivedAt) - new Date(a.receivedAt))
    .slice(0, 6);

  const tbody = document.getElementById("recent-requests-body");

  if (recent.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="table-empty">No requests received yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = recent
    .map((r) => {
      const status = computeStatus(r);
      const meta = getStatusMeta(status);
      return `
      <tr class="clickable" data-open-id="${r.id}">
        <td class="req-id">${r.id}</td>
        <td>${r.type}</td>
        <td class="member-ref">${r.memberRef}</td>
        <td class="mono">${r.documents.length}</td>
        <td class="mono">${formatTimestamp(r.receivedAt)}</td>
        <td><span class="chip chip-${meta.tone}">${meta.label}</span></td>
      </tr>`;
    })
    .join("");

  tbody.querySelectorAll("[data-open-id]").forEach((row) => {
    row.addEventListener("click", () => {
      window.location.href = `case-details.html?id=${row.getAttribute("data-open-id")}`;
    });
  });
}

function initDashboard() {
  const requests = Store.getAll();
  renderKpis(computeCounts(requests));
  renderBreakdown(requests);
  renderRecentRequests(requests);
}

document.addEventListener("DOMContentLoaded", () => {
  renderSidebar("dashboard");
  initDashboard();
});

/* Re-render if the page is restored from the browser's back/forward cache,
   so navigating back reflects decisions made on other pages. */
window.addEventListener("pageshow", (e) => {
  if (e.persisted) initDashboard();
});
