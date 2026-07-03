/* ==========================================================================
   dGTL Clarity — Analytics (Objective 5: leadership visibility; BRD §12)
   Demo-data insights are computed live from the synthetic data set.
   The Success Metrics table reflects BRD §12 target-state figures, which
   are production goals rather than something measurable from demo data.
   ========================================================================== */

const SUCCESS_METRICS = [
  { metric: "Time from document receipt to analyst-ready case", target: "Reduce by 60–70% vs. manual triage" },
  { metric: "Missing-document follow-up drafting time", target: "Reduce to near-zero (auto-drafted)" },
  { metric: "Cross-document inconsistencies caught pre-decision", target: "Increase detection rate vs. manual baseline" },
  { metric: "Analyst decisions requiring re-work", target: "Reduce via complete, single-screen case context" },
];

function renderOverviewKpis(requests) {
  const totalDocuments = requests.reduce((sum, r) => sum + r.documents.length, 0);
  const totalFindings = requests.reduce((sum, r) => sum + (r.findings ? r.findings.length : 0), 0);
  const resolvedCount = requests.filter((r) => !!r.resolution).length;

  document.getElementById("kpi-grid").innerHTML = `
    <div class="kpi-tile tone-neutral">
      <div class="kpi-label">Total Requests</div>
      <div class="kpi-value mono">${requests.length}</div>
    </div>
    <div class="kpi-tile tone-neutral">
      <div class="kpi-label">Documents Processed</div>
      <div class="kpi-value mono">${totalDocuments}</div>
    </div>
    <div class="kpi-tile tone-red">
      <div class="kpi-label">Findings Raised</div>
      <div class="kpi-value mono">${totalFindings}</div>
    </div>
    <div class="kpi-tile tone-green">
      <div class="kpi-label">Requests Resolved</div>
      <div class="kpi-value mono">${resolvedCount}</div>
    </div>
  `;
}

function renderBarBreakdown(containerId, rows, onRowClick) {
  const max = Math.max(...rows.map((r) => r.count), 1);
  const el = document.getElementById(containerId);
  el.innerHTML = rows
    .map(
      (r) => `
    <button class="breakdown-row" type="button" data-label="${r.label}">
      <div class="breakdown-label">${r.label}</div>
      <div class="breakdown-track">
        <div class="breakdown-fill" style="width:${(r.count / max) * 100}%"></div>
      </div>
      <div class="breakdown-count mono">${r.count}</div>
    </button>`
    )
    .join("");

  el.querySelectorAll("[data-label]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const row = rows.find((r) => r.label === btn.getAttribute("data-label"));
      onRowClick(row.label, row.count);
    });
  });
}

function renderTypeBreakdown(requests) {
  const rows = computeTypeBreakdown(requests).map((b) => ({ label: b.type, count: b.count }));
  renderBarBreakdown("type-breakdown", rows, (label, count) => showInsight(generateTypeInsight(label, count, requests)));
}

function renderFindingsByCategory(requests) {
  const counts = { Validation: 0, Forensic: 0 };
  requests.forEach((r) => (r.findings || []).forEach((f) => (counts[f.category] = (counts[f.category] || 0) + 1)));
  const rows = Object.entries(counts).map(([label, count]) => ({ label, count }));
  renderBarBreakdown("findings-breakdown", rows, (label, count) =>
    showInsight(generateFindingsInsight(label, count, requests))
  );
}

function renderDecisionBreakdown(requests) {
  const counts = {};
  requests
    .filter((r) => r.resolution)
    .forEach((r) => {
      const d = r.resolution.decision;
      counts[d] = (counts[d] || 0) + 1;
    });
  const rows = Object.entries(counts).map(([label, count]) => ({ label, count }));
  const el = document.getElementById("decision-breakdown");
  if (rows.length === 0) {
    el.innerHTML = `<div class="table-empty">No decisions recorded yet.</div>`;
    return;
  }
  renderBarBreakdown("decision-breakdown", rows, (label, count) =>
    showInsight(generateDecisionInsight(label, count, requests))
  );
}

/* ---------- Insight generation ----------
   Computed, plain-language summaries drawn from the current data set —
   not a live model call (BRD §4.2/§9: demo uses pre-scripted, fixed-data
   behaviour). Kept consistent with NFR Transparency: findings are always
   shown in plain language, never as a black-box score alone. */

function showInsight(text) {
  document.getElementById("insight-text").textContent = text;
  document.getElementById("insight-panel").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function generateTypeInsight(type, count, requests) {
  const total = requests.length;
  const pct = Math.round((count / total) * 100);
  const breakdown = computeTypeBreakdown(requests);
  const isTopType = breakdown.every((b) => b.type === type || b.count <= count);

  const ofType = requests.filter((r) => r.type === type);
  const typeWithFindings = ofType.filter((r) => r.findings && r.findings.length > 0).length;
  const overallWithFindings = requests.filter((r) => r.findings && r.findings.length > 0).length;
  const typeRate = Math.round((typeWithFindings / count) * 100);
  const overallRate = Math.round((overallWithFindings / total) * 100);

  const missingCount = ofType.filter((r) => getMissingDocuments(r).length > 0 && !r.resolution).length;
  const resolvedCount = ofType.filter((r) => !!r.resolution).length;

  const sentences = [];

  sentences.push(
    isTopType
      ? `${type} is the highest-volume request type right now, making up ${pct}% of everything in the queue.`
      : `${type} makes up ${pct}% of total intake — ${count} of ${total} requests.`
  );

  if (typeWithFindings > 0 && typeRate > overallRate + 5) {
    sentences.push(
      `${typeRate}% of ${type} requests carry at least one finding, noticeably above the ${overallRate}% average across all types — this is the type most worth watching for consistency issues.`
    );
  } else if (typeWithFindings === 0) {
    sentences.push(`None of these have raised a finding so far, so the bottleneck for this type is purely document completeness rather than data mismatches.`);
  } else if (typeRate < overallRate - 5) {
    sentences.push(`Its finding rate (${typeRate}%) sits below the ${overallRate}% average, so this type is moving through comparatively cleanly.`);
  } else {
    sentences.push(`Its finding rate (${typeRate}%) is roughly in line with the ${overallRate}% average across all request types.`);
  }

  if (missingCount > 0) {
    sentences.push(`${missingCount} of these ${missingCount === 1 ? "is" : "are"} still sitting on incomplete checklists, waiting on the member to send back outstanding documents.`);
  }

  sentences.push(`${resolvedCount} of ${count} have reached a final decision so far; the rest are still moving through review.`);

  return sentences.join(" ");
}

function generateFindingsInsight(category, count, requests) {
  const allFindings = requests.flatMap((r) => ({ findings: r.findings || [], request: r })).flatMap((x) =>
    x.findings.map((f) => ({ ...f, request: x.request }))
  );
  const totalFindings = allFindings.length;
  const pct = totalFindings > 0 ? Math.round((count / totalFindings) * 100) : 0;
  const inCategory = allFindings.filter((f) => f.category === category);
  const resolvedInCategory = inCategory.filter((f) => !!f.request.resolution);

  const sentences = [];

  sentences.push(`${category} findings make up ${count} of ${totalFindings} findings raised so far (${pct}%).`);

  sentences.push(
    category === "Forensic"
      ? `These flag document authenticity concerns — irregular seals, layouts, or file metadata — rather than simple data mismatches, which tends to make them harder to resolve without specialist input.`
      : `These are cross-document mismatches — a date or a name spelled differently between two documents in the same request — which an analyst can usually resolve by inspecting both documents side by side.`
  );

  if (resolvedInCategory.length === 0) {
    sentences.push(`None of the ${category.toLowerCase()} cases have been decided yet — they're all still sitting in the Needs Attention workspace awaiting analyst review.`);
  } else {
    const escalatedCount = resolvedInCategory.filter((f) => f.request.resolution.decision === "Escalated to Investigation Team").length;
    if (escalatedCount === resolvedInCategory.length) {
      sentences.push(`Every ${category.toLowerCase()} case decided so far has been escalated to the Investigation Team rather than confirmed and proceeded.`);
    } else if (escalatedCount === 0) {
      sentences.push(`So far, analysts have confirmed and proceeded on every decided ${category.toLowerCase()} case rather than escalating.`);
    } else {
      sentences.push(`Of the ${category.toLowerCase()} cases decided so far, ${escalatedCount} of ${resolvedInCategory.length} were escalated to the Investigation Team.`);
    }
  }

  return sentences.join(" ");
}

function generateDecisionInsight(decision, count, requests) {
  const resolved = requests.filter((r) => !!r.resolution);
  const withDecision = resolved.filter((r) => r.resolution.decision === decision);
  const pct = resolved.length > 0 ? Math.round((count / resolved.length) * 100) : 0;

  const sentences = [];
  sentences.push(`"${decision}" is the outcome for ${count} of ${resolved.length} resolved requests so far (${pct}%).`);

  if (decision === "Approved & Processed") {
    sentences.push(`Every case in this bucket had a complete checklist and zero findings — the cleanest possible path through the system, with nothing for the analyst to weigh up beyond a final sign-off.`);
  } else if (decision === "Escalated to Investigation Team") {
    const findingBacked = withDecision.filter((r) => r.findings && r.findings.length > 0).length;
    sentences.push(
      findingBacked === withDecision.length
        ? `Every escalation stemmed from a flagged finding, not a missing document — this route is reserved for cases the analyst judged too risky to confirm and proceed on alone.`
        : `Most escalations stemmed from a flagged finding the analyst judged too risky to confirm and proceed on alone.`
    );
  } else if (decision === "Confirmed & Proceeded") {
    sentences.push(`These cases had an open finding, but the analyst reviewed the detail and judged it safe to continue rather than escalating — worth spot-checking to confirm that judgement call was applied consistently.`);
  } else if (decision === "Sent Request to Member") {
    sentences.push(`These cases were held up purely by an incomplete checklist — the auto-drafted follow-up email did the drafting work, so the analyst only needed to review and send it.`);
  }

  return sentences.join(" ");
}

function renderSuccessMetricsTable() {
  document.getElementById("success-metrics-body").innerHTML = SUCCESS_METRICS.map(
    (m) => `<tr><td>${m.metric}</td><td class="metric-target">${m.target}</td></tr>`
  ).join("");
}

function initAnalytics() {
  const requests = Store.getAll();
  renderOverviewKpis(requests);
  renderTypeBreakdown(requests);
  renderFindingsByCategory(requests);
  renderDecisionBreakdown(requests);
  renderSuccessMetricsTable();
}

document.addEventListener("DOMContentLoaded", () => {
  renderSidebar("analytics");
  initAnalytics();
});

/* Re-render if the page is restored from the browser's back/forward cache,
   so navigating back reflects decisions made on other pages. */
window.addEventListener("pageshow", (e) => {
  if (e.persisted) initAnalytics();
});
