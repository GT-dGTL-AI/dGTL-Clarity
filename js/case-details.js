/* ==========================================================================
   dGTL Clarity — Case Details
   Consolidates Document Analysis (FR-05–07), Checklist Validation (FR-08–10),
   Consistency Findings (FR-11–14) and the Decision Screen (FR-15–19) into a
   single screen, per NFR Usability: "analyst should not need to navigate
   away from a case to act on it."
   ========================================================================== */

const ANALYSIS_STEPS_CD = [
  "Classifying documents",
  "Extracting key fields",
  "Validating checklist",
  "Running consistency checks",
  "Finalizing result",
];

function getRequestIdFromUrl() {
  return new URLSearchParams(window.location.search).get("id");
}

/* ---------- Draft correspondence (FR-10) ---------- */

function generateDraftEmail(request) {
  const missing = getMissingDocuments(request);
  const itemsList = missing.map((m) => `  - ${m}`).join("\n");
  return `Dear Member,

Thank you for your recent ${request.type} request (Reference: ${request.memberRef}).

To proceed with processing your request, we require the following outstanding document(s):

${itemsList}

Please return the above at your earliest convenience so that we can continue processing your request without delay.

Kind regards,
Retirement Services Team`;
}

/* ---------- Summary header ---------- */

function renderSummary(request) {
  const status = computeStatus(request);
  const meta = getStatusMeta(status);
  document.getElementById("case-summary").innerHTML = `
    <div class="summary-field">
      <div class="summary-label">Request ID</div>
      <div class="summary-value mono">${request.id}</div>
    </div>
    <div class="summary-field">
      <div class="summary-label">Type</div>
      <div class="summary-value">${request.type}</div>
    </div>
    <div class="summary-field">
      <div class="summary-label">Member Ref</div>
      <div class="summary-value mono">${request.memberRef}</div>
    </div>
    <div class="summary-field">
      <div class="summary-label">Documents</div>
      <div class="summary-value mono">${request.documents.length}</div>
    </div>
    <div class="summary-field">
      <div class="summary-label">Received</div>
      <div class="summary-value mono">${formatTimestamp(request.receivedAt)}</div>
    </div>
    <div class="summary-field">
      <div class="summary-label">Status</div>
      <div class="summary-value"><span class="chip chip-${meta.tone}">${meta.label}</span></div>
    </div>
  `;
  document.title = `${request.id} — dGTL Clarity`;
}

/* ---------- Documents & extraction (FR-05, FR-06, FR-07) ---------- */

function renderDocuments(request) {
  const el = document.getElementById("documents-body");

  if (request.documents.length === 0) {
    el.innerHTML = `<div class="table-empty">No documents received yet.</div>`;
    return;
  }

  el.innerHTML = request.documents
    .map((doc) => {
      const pct = Math.round(doc.confidence * 100);
      const fields = Object.entries(doc.fields || {})
        .map(
          ([label, value]) => `
        <div>
          <div class="field-label">${label}</div>
          <div class="field-value">${value}</div>
        </div>`
        )
        .join("");

      return `
      <div class="doc-card">
        <div class="doc-card-header">
          <div>
            <div class="doc-type">${doc.classifiedType}</div>
            <div class="doc-filename">${doc.fileName}</div>
          </div>
          <div class="confidence-wrap">
            <div class="confidence-track">
              <div class="confidence-fill" style="width:${pct}%"></div>
            </div>
            <div class="confidence-label mono">${pct}%</div>
          </div>
        </div>
        <div class="field-grid">${fields}</div>
      </div>`;
    })
    .join("");
}

/* ---------- Checklist (FR-08, FR-09) ---------- */

function renderChecklist(request) {
  const required = CHECKLISTS[request.type] || [];
  const receivedTypes = request.documents.map((d) => d.classifiedType);
  const receivedCount = required.filter((doc) => receivedTypes.includes(doc.name)).length;

  document.getElementById("checklist-progress-label").textContent = `${receivedCount} of ${required.length} received`;
  document.getElementById("checklist-progress-fill").style.width = `${(receivedCount / required.length) * 100}%`;

  const el = document.getElementById("checklist-body");

  el.innerHTML = required
    .map((doc) => {
      const received = receivedTypes.includes(doc.name);
      return `
      <div class="checklist-card">
        <div class="checklist-card-header">
          <div class="checklist-icon ${received ? "received" : "missing"}">${received ? "&#10003;" : "!"}</div>
          <div class="checklist-doc-name">${doc.name}</div>
          <div class="checklist-status-label ${received ? "received" : "missing"}">${received ? "Received" : "Missing"}</div>
        </div>
        <div class="checklist-meta">
          <div>
            <div class="meta-label">Issuing Authority</div>
            <div class="meta-value">${doc.issuingAuthority}</div>
          </div>
          <div>
            <div class="meta-label">Accepted Format</div>
            <div class="meta-value">${doc.acceptedFormat}</div>
          </div>
        </div>
        <div class="checklist-verifies">${doc.verifies}</div>
      </div>`;
    })
    .join("");
}

/* ---------- Findings (FR-11–FR-14) ---------- */

function renderFindings(request) {
  const el = document.getElementById("findings-body");

  if (!request.findings || request.findings.length === 0) {
    el.innerHTML = `<div class="no-findings-note">&#10003; No inconsistencies or irregularities identified.</div>`;
    return;
  }

  el.innerHTML = request.findings
    .map((f) => {
      const tagClass = f.category === "Forensic" ? "tag-purple" : "tag-blue";
      return `
      <div class="finding-item">
        <div class="finding-item-header">
          <span class="tag ${tagClass}">${f.category}</span>
        </div>
        <div class="finding-desc">${f.description}</div>
      </div>`;
    })
    .join("");
}

/* ---------- Activity log (FR-19) ---------- */

function renderActivityLog(request) {
  const el = document.getElementById("activity-body");
  const entries = [...request.activityLog].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  el.innerHTML = entries
    .map(
      (a) => `
    <div class="activity-item">
      <div class="activity-time mono">${formatTimestamp(a.timestamp)}</div>
      <div class="activity-body">
        <div><span class="activity-actor">${a.actor}</span> &mdash; ${a.action}</div>
        ${a.comment ? `<div class="activity-comment">"${a.comment}"</div>` : ""}
      </div>
    </div>`
    )
    .join("");
}

/* ---------- Decision panel (FR-15–FR-19) ---------- */

function logActivity(request, actor, action, comment) {
  const entry = { timestamp: new Date().toISOString(), actor, action };
  if (comment) entry.comment = comment;
  const activityLog = [...request.activityLog, entry];
  return activityLog;
}

function finalizeDecision(request, decision, comment) {
  const activityLog = logActivity(request, "J. Whitcombe", decision, comment);
  const resolution = {
    decision,
    comment: comment || "",
    actor: "J. Whitcombe",
    timestamp: new Date().toISOString(),
  };
  Store.update(request.id, { resolution, activityLog });
  loadAndRenderCase();
}

function renderDecisionPanel(request) {
  const el = document.getElementById("decision-panel-body");
  const status = computeStatus(request);

  if (request.resolution) {
    el.innerHTML = `
      <div class="resolution-banner">
        <div class="resolution-decision">${request.resolution.decision}</div>
        <div class="resolution-meta">${request.resolution.actor} &middot; ${formatTimestamp(request.resolution.timestamp)}</div>
        ${request.resolution.comment ? `<div class="resolution-comment">"${request.resolution.comment}"</div>` : ""}
      </div>
    `;
    return;
  }

  if (status === "Pending Analysis") {
    el.innerHTML = `
      <div class="decision-note">This request has not yet been analyzed. Run analysis to generate classification, checklist and consistency results.</div>
      <button class="btn btn-primary" id="analyze-now-btn" style="width:100%; justify-content:center;">Analyze Now</button>
    `;
    document.getElementById("analyze-now-btn").addEventListener("click", () => analyzeThisRequest(request.id));
    return;
  }

  if (status === "Analyzing") {
    el.innerHTML = `<div class="decision-note">Analysis in progress&hellip;</div>`;
    return;
  }

  if (status === "Needs Information") {
    el.innerHTML = `
      <div class="decision-note">Checklist is incomplete. Review the draft correspondence below, then send it to the member to request the outstanding documents.</div>
      <label class="field-label" for="comment-box">Analyst comment (optional)</label>
      <textarea class="comment-box" id="comment-box" placeholder="Add a note for the case record&hellip;"></textarea>
      <div class="decision-actions">
        <button class="btn btn-primary" id="send-to-member-btn">Send Request to Member</button>
      </div>
    `;
    document.getElementById("send-to-member-btn").addEventListener("click", () => {
      const comment = document.getElementById("comment-box").value.trim();
      finalizeDecision(request, "Sent Request to Member", comment);
    });
    return;
  }

  if (status === "Needs Review") {
    el.innerHTML = `
      <div class="decision-note">One or more findings require analyst judgement. This request cannot be auto-approved.</div>
      <label class="field-label" for="comment-box">Analyst comment</label>
      <textarea class="comment-box" id="comment-box" placeholder="Explain your decision for the case record&hellip;"></textarea>
      <div class="decision-actions">
        <button class="btn btn-primary" id="confirm-proceed-btn">Confirm &amp; Proceed</button>
        <button class="btn btn-danger" id="escalate-btn">Escalate to Investigation Team</button>
      </div>
    `;
    document.getElementById("confirm-proceed-btn").addEventListener("click", () => {
      const comment = document.getElementById("comment-box").value.trim();
      finalizeDecision(request, "Confirmed & Proceeded", comment);
    });
    document.getElementById("escalate-btn").addEventListener("click", () => {
      const comment = document.getElementById("comment-box").value.trim();
      finalizeDecision(request, "Escalated to Investigation Team", comment);
    });
    return;
  }

  /* Ready to Process */
  el.innerHTML = `
    <div class="decision-note">Checklist complete, no findings identified. This request is ready to process.</div>
    <label class="field-label" for="comment-box">Analyst comment (optional)</label>
    <textarea class="comment-box" id="comment-box" placeholder="Add a note for the case record&hellip;"></textarea>
    <div class="decision-actions">
      <button class="btn btn-primary" id="approve-btn">Approve &amp; Process</button>
    </div>
  `;
  document.getElementById("approve-btn").addEventListener("click", () => {
    const comment = document.getElementById("comment-box").value.trim();
    finalizeDecision(request, "Approved & Processed", comment);
  });
}

/* ---------- Correspondence card (FR-10) — shown only when checklist incomplete ---------- */

function renderCorrespondenceCard(request) {
  const card = document.getElementById("correspondence-card");
  const status = computeStatus(request);

  if (status !== "Needs Information" || request.resolution) {
    card.style.display = "none";
    return;
  }

  card.style.display = "";
  document.getElementById("email-draft").value = generateDraftEmail(request);
}

/* ---------- Analysis pipeline (reused from Request Queue) ---------- */

function analyzeThisRequest(id) {
  const modal = document.getElementById("analysis-modal-overlay");
  const stepList = document.getElementById("step-list");
  modal.classList.remove("hidden");
  document.getElementById("modal-req-id").textContent = id;
  document.getElementById("modal-progress-sub").textContent = "Running automated analysis…";

  let stepIdx = 0;
  const renderSteps = (activeIndex) => {
    stepList.innerHTML = ANALYSIS_STEPS_CD.map((step, i) => {
      let cls = "";
      let icon = "";
      if (i < activeIndex) {
        cls = "done";
        icon = "&#10003;";
      } else if (i === activeIndex) {
        cls = "active";
      }
      return `<li class="step-item ${cls}"><span class="step-icon">${icon}</span>${step}</li>`;
    }).join("");
  };

  renderSteps(stepIdx);
  const timer = setInterval(() => {
    stepIdx++;
    if (stepIdx >= ANALYSIS_STEPS_CD.length) {
      clearInterval(timer);
      renderSteps(ANALYSIS_STEPS_CD.length);
      setTimeout(() => {
        modal.classList.add("hidden");
        Store.update(id, { analysisStatus: "Analyzed" });
        loadAndRenderCase();
      }, 200);
      return;
    }
    renderSteps(stepIdx);
  }, 450);
}

/* ---------- Init ---------- */

function loadAndRenderCase() {
  const id = getRequestIdFromUrl();
  const request = Store.getById(id);
  const notFound = document.getElementById("not-found");
  const content = document.getElementById("case-content");

  if (!request) {
    notFound.style.display = "";
    content.style.display = "none";
    return;
  }

  notFound.style.display = "none";
  content.style.display = "";

  renderSummary(request);
  renderDocuments(request);
  renderChecklist(request);
  renderFindings(request);
  renderCorrespondenceCard(request);
  renderDecisionPanel(request);
  renderActivityLog(request);
}

document.addEventListener("DOMContentLoaded", () => {
  renderSidebar("");
  loadAndRenderCase();
  document.getElementById("back-link").addEventListener("click", () => window.history.back());
});

/* Re-render if the page is restored from the browser's back/forward cache,
   so navigating back/forward always reflects the latest saved decision. */
window.addEventListener("pageshow", (e) => {
  if (e.persisted) loadAndRenderCase();
});
