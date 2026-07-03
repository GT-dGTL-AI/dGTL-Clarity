/* ==========================================================================
   dGTL Clarity — Request Queue (FR-01, FR-02, FR-03, FR-04)
   Analysis is pre-scripted against fixed data (BRD §9 note); the progress
   indicator simulates the classification/checklist/consistency pipeline.
   ========================================================================== */

const ANALYSIS_STEPS = [
  "Classifying documents",
  "Extracting key fields",
  "Validating checklist",
  "Running consistency checks",
  "Finalizing result",
];

const STEP_INTERVAL_MS = 450;

const QUEUE_STATUS_OPTIONS = ["Pending Analysis", "Ready to Process", "Needs Review", "Needs Information", "Resolved"];

/* ---------- Table rendering (FR-01) ---------- */

function renderQueueTable(requests, isFiltered) {
  const tbody = document.getElementById("queue-body");

  if (requests.length === 0) {
    const message = isFiltered ? "No requests match the selected filters." : "No requests in the queue.";
    tbody.innerHTML = `<tr><td colspan="7" class="table-empty">${message}</td></tr>`;
    return;
  }

  const sorted = [...requests].sort((a, b) => new Date(b.receivedAt) - new Date(a.receivedAt));

  tbody.innerHTML = sorted
    .map((r) => {
      const status = computeStatus(r);
      const meta = getStatusMeta(status);
      const canAnalyze = r.analysisStatus === "Not Started";
      const actionHtml = canAnalyze
        ? `<button class="btn btn-secondary btn-sm" data-analyze-id="${r.id}">Analyze</button>`
        : `<span class="text-muted mono" style="font-size:12px;">&mdash;</span>`;

      return `
      <tr class="clickable" data-open-id="${r.id}">
        <td class="req-id">${r.id}</td>
        <td>${r.type}</td>
        <td class="member-ref">${r.memberRef}</td>
        <td class="mono">${r.documents.length}</td>
        <td class="mono">${formatTimestamp(r.receivedAt)}</td>
        <td><span class="chip chip-${meta.tone}">${meta.label}</span></td>
        <td class="action-cell">${actionHtml}</td>
      </tr>`;
    })
    .join("");

  tbody.querySelectorAll("[data-analyze-id]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      analyzeSingle(btn.getAttribute("data-analyze-id"));
    });
  });

  tbody.querySelectorAll("[data-open-id]").forEach((row) => {
    row.addEventListener("click", () => {
      window.location.href = `case-details.html?id=${row.getAttribute("data-open-id")}`;
    });
  });
}

function renderQueueKpis(requests) {
  const counts = computeCounts(requests);
  const el = document.getElementById("kpi-grid");
  el.innerHTML = `
    <div class="kpi-tile tone-neutral">
      <div class="kpi-label">Total Requests</div>
      <div class="kpi-value mono">${counts.total}</div>
    </div>
    <div class="kpi-tile tone-neutral">
      <div class="kpi-label">Pending Analysis</div>
      <div class="kpi-value mono">${counts.pendingAnalysis}</div>
    </div>
    <div class="kpi-tile tone-red">
      <div class="kpi-label">Needs Review</div>
      <div class="kpi-value mono">${counts.needsReview}</div>
    </div>
    <div class="kpi-tile tone-amber">
      <div class="kpi-label">Needs More Information</div>
      <div class="kpi-value mono">${counts.needsInformation}</div>
    </div>
  `;
}

/* ---------- Filtering (type + status, syncs with the URL) ---------- */

function populateFilterSelects() {
  const typeSelect = document.getElementById("filter-type");
  const statusSelect = document.getElementById("filter-status");

  typeSelect.innerHTML = [`<option value="">All Types</option>`]
    .concat(REQUEST_TYPES.map((t) => `<option value="${t}">${t}</option>`))
    .join("");

  statusSelect.innerHTML = [`<option value="">All Statuses</option>`]
    .concat(QUEUE_STATUS_OPTIONS.map((s) => `<option value="${s}">${s}</option>`))
    .join("");
}

function getFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return { type: params.get("type") || "", status: params.get("status") || "" };
}

function syncUrlWithFilters(type, status) {
  const params = new URLSearchParams();
  if (type) params.set("type", type);
  if (status) params.set("status", status);
  const query = params.toString();
  window.history.replaceState({}, "", window.location.pathname + (query ? `?${query}` : ""));
}

function applyFilterBar(type, status, matchCount, totalCount) {
  const sub = document.getElementById("queue-sub");
  const hasFilter = !!type || !!status;

  if (hasFilter) {
    const parts = [type ? `type: ${type}` : null, status ? `status: ${status}` : null].filter(Boolean);
    sub.textContent = `Showing ${matchCount} of ${totalCount} requests — filtered by ${parts.join(", ")}`;
  } else {
    sub.textContent = "Sorted by most recently received";
  }
  document.getElementById("clear-filter-btn").style.display = hasFilter ? "" : "none";
}

function onFilterChange() {
  const type = document.getElementById("filter-type").value;
  const status = document.getElementById("filter-status").value;
  syncUrlWithFilters(type, status);
  refreshQueue();
}

function refreshQueue() {
  const requests = Store.getAll();
  const type = document.getElementById("filter-type").value;
  const status = document.getElementById("filter-status").value;

  const filtered = requests.filter((r) => {
    if (type && r.type !== type) return false;
    if (status && computeStatus(r) !== status) return false;
    return true;
  });

  renderQueueKpis(requests);
  applyFilterBar(type, status, filtered.length, requests.length);
  renderQueueTable(filtered, !!(type || status));
  updateAnalyzeAllButton(requests);
}

function updateAnalyzeAllButton(requests) {
  const btn = document.getElementById("analyze-all-btn");
  const pendingCount = requests.filter((r) => r.analysisStatus === "Not Started").length;
  btn.disabled = pendingCount === 0;
  btn.textContent = pendingCount > 0 ? `Analyze All Pending (${pendingCount})` : "Analyze All Pending";
}

/* ---------- Progress modal (FR-04, NFR Performance) ---------- */

const modalEl = () => document.getElementById("analysis-modal-overlay");

function showModal() {
  modalEl().classList.remove("hidden");
}

function hideModal() {
  modalEl().classList.add("hidden");
}

function setModalHeader(reqId, subText) {
  document.getElementById("modal-req-id").textContent = reqId;
  document.getElementById("modal-progress-sub").textContent = subText;
}

function renderStepList(activeIndex) {
  const list = document.getElementById("step-list");
  list.innerHTML = ANALYSIS_STEPS.map((step, i) => {
    let cls = "";
    let iconContent = "";
    if (i < activeIndex) {
      cls = "done";
      iconContent = "&#10003;";
    } else if (i === activeIndex) {
      cls = "active";
    }
    return `<li class="step-item ${cls}"><span class="step-icon">${iconContent}</span>${step}</li>`;
  }).join("");
}

/* Runs the simulated step-by-step pipeline for one request, then resolves. */
function runAnalysisSteps() {
  return new Promise((resolve) => {
    let stepIdx = 0;
    renderStepList(stepIdx);
    const timer = setInterval(() => {
      stepIdx++;
      if (stepIdx >= ANALYSIS_STEPS.length) {
        clearInterval(timer);
        renderStepList(ANALYSIS_STEPS.length);
        setTimeout(resolve, 200);
        return;
      }
      renderStepList(stepIdx);
    }, STEP_INTERVAL_MS);
  });
}

async function analyzeSingle(id) {
  const request = Store.getById(id);
  if (!request) return;

  showModal();
  setModalHeader(id, "Running automated analysis…");
  await runAnalysisSteps();
  Store.update(id, { analysisStatus: "Analyzed" });
  hideModal();
  refreshQueue();
}

async function analyzeAllPending() {
  const pending = Store.getAll().filter((r) => r.analysisStatus === "Not Started");
  if (pending.length === 0) return;

  document.getElementById("analyze-all-btn").disabled = true;
  showModal();

  for (let i = 0; i < pending.length; i++) {
    const req = pending[i];
    setModalHeader(req.id, `Analyzing request ${i + 1} of ${pending.length}…`);
    await runAnalysisSteps();
    Store.update(req.id, { analysisStatus: "Analyzed" });
    refreshQueue();
  }

  hideModal();
  refreshQueue();
}

function initRequestQueue() {
  populateFilterSelects();

  const { type, status } = getFiltersFromUrl();
  document.getElementById("filter-type").value = type;
  document.getElementById("filter-status").value = status;

  refreshQueue();

  document.getElementById("analyze-all-btn").addEventListener("click", analyzeAllPending);
  document.getElementById("filter-type").addEventListener("change", onFilterChange);
  document.getElementById("filter-status").addEventListener("change", onFilterChange);
  document.getElementById("clear-filter-btn").addEventListener("click", () => {
    document.getElementById("filter-type").value = "";
    document.getElementById("filter-status").value = "";
    onFilterChange();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderSidebar("queue");
  initRequestQueue();
});

/* Re-render if the page is restored from the browser's back/forward cache,
   so navigating back reflects decisions made on other pages. */
window.addEventListener("pageshow", (e) => {
  if (e.persisted) refreshQueue();
});
