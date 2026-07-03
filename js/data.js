/* ==========================================================================
   dGTL Clarity — shared data model
   Synthetic, illustrative data only (BRD §13). Pre-scripted, not
   live OCR/LLM output (BRD §4.2, §9 note). Persisted to localStorage so
   state (analysis run, decisions) survives navigation between pages.
   ========================================================================== */

const STORAGE_KEY = "dgtl_clarity_requests_v2";

const REQUEST_TYPES = [
  "Death Claim",
  "Pension Sharing Order",
  "Power of Attorney",
  "Bank Detail Change",
];

/* Required-document checklist per request type (FR-08). Illustrative,
   per BRD §13 — final checklists to be validated against client policy.
   Each item carries the detail a processing analyst actually checks:
   who issues the document, what format is acceptable, and what it verifies. */
const CHECKLISTS = {
  "Death Claim": [
    {
      name: "Death Certificate",
      issuingAuthority: "General Register Office / Local Registrar",
      acceptedFormat: "Certified copy (original or certified true copy)",
      verifies: "Confirms the date and registered fact of death.",
    },
    {
      name: "Claim Form",
      issuingAuthority: "Completed by claimant",
      acceptedFormat: "Signed original — wet or e-signature",
      verifies: "Captures claimant details and the basis of the claim.",
    },
    {
      name: "Beneficiary Proof of ID",
      issuingAuthority: "Government-issued ID",
      acceptedFormat: "Certified copy of passport or driving licence",
      verifies: "Confirms the identity of the beneficiary.",
    },
  ],
  "Pension Sharing Order": [
    {
      name: "Court Sealed Pension Sharing Order",
      issuingAuthority: "HM Courts & Tribunals Service (HMCTS)",
      acceptedFormat: "Court-sealed original or certified copy",
      verifies: "Sets out the terms of the pension share.",
    },
    {
      name: "Decree Absolute / Final Order",
      issuingAuthority: "Family Court",
      acceptedFormat: "Certified copy",
      verifies: "Confirms the dissolution of marriage is finalised.",
    },
    {
      name: "Member ID Verification",
      issuingAuthority: "Government-issued ID",
      acceptedFormat: "Certified copy of passport or driving licence",
      verifies: "Confirms the identity of the pension scheme member.",
    },
  ],
  "Power of Attorney": [
    {
      name: "Power of Attorney Deed",
      issuingAuthority: "Solicitor / notary-witnessed deed",
      acceptedFormat: "Certified copy of the registered deed",
      verifies: "Establishes the authority granted to the attorney.",
    },
    {
      name: "Attorney Proof of ID",
      issuingAuthority: "Government-issued ID",
      acceptedFormat: "Certified copy of passport or driving licence",
      verifies: "Confirms the identity of the acting attorney.",
    },
    {
      name: "OPG Registration Certificate",
      issuingAuthority: "Office of the Public Guardian (OPG)",
      acceptedFormat: "Original registration certificate or certified copy",
      verifies: "Confirms the Power of Attorney is validly registered.",
    },
  ],
  "Bank Detail Change": [
    {
      name: "Bank Detail Change Form",
      issuingAuthority: "Completed by member",
      acceptedFormat: "Signed original",
      verifies: "Captures the instruction to update payment details.",
    },
    {
      name: "Proof of Bank Account",
      issuingAuthority: "Member's bank / building society",
      acceptedFormat: "Voided cheque or bank statement/letter (last 3 months)",
      verifies: "Confirms the account name matches the member record.",
    },
    {
      name: "Member ID Verification",
      issuingAuthority: "Government-issued ID",
      acceptedFormat: "Certified copy of passport or driving licence",
      verifies: "Confirms the identity of the member requesting the change.",
    },
  ],
};

/* Status colour coding per BRD §10:
   green = ready to process, amber = more information needed, red = needs review */
const STATUS_META = {
  "Pending Analysis": { tone: "neutral", label: "Pending Analysis" },
  "Analyzing": { tone: "blue", label: "Analyzing" },
  "Ready to Process": { tone: "green", label: "Ready to Process" },
  "Needs Review": { tone: "red", label: "Needs Review" },
  "Needs Information": { tone: "amber", label: "Needs Information" },
  "Resolved": { tone: "neutral", label: "Resolved" },
};

/* ---------- Seed data ---------- */

function seedRequests() {
  return [
    {
      id: "REQ-DC-4417",
      type: "Death Claim",
      memberRef: "MBR-771042",
      receivedAt: "2026-06-29T09:12:00",
      analysisStatus: "Analyzed",
      documents: [
        {
          fileName: "death_certificate_scan.pdf",
          classifiedType: "Death Certificate",
          confidence: 0.97,
          fields: { "Date of Death": "12 Mar 2026", "Registered Name": "Jonathan A. Reyes" },
        },
        {
          fileName: "claim_form_signed.pdf",
          classifiedType: "Claim Form",
          confidence: 0.95,
          fields: { "Date of Death (as stated)": "14 Mar 2026", "Claimant Name": "Maria Reyes" },
        },
        {
          fileName: "beneficiary_id.pdf",
          classifiedType: "Beneficiary Proof of ID",
          confidence: 0.91,
          fields: { "Name on ID": "Maria Reyes", "ID Type": "Passport" },
        },
      ],
      findings: [
        {
          category: "Validation",
          description:
            "Date of death on the Claim Form (14 Mar 2026) does not match the Death Certificate (12 Mar 2026).",
        },
      ],
      resolution: null,
      activityLog: [
        { timestamp: "2026-06-29T09:12:00", actor: "System", action: "Request received" },
        { timestamp: "2026-06-30T11:04:00", actor: "System", action: "Analysis completed — 1 finding raised" },
      ],
    },
    {
      id: "REQ-DC-4418",
      type: "Death Claim",
      memberRef: "MBR-771118",
      receivedAt: "2026-06-30T14:40:00",
      analysisStatus: "Analyzed",
      documents: [
        {
          fileName: "death_certificate.pdf",
          classifiedType: "Death Certificate",
          confidence: 0.98,
          fields: { "Date of Death": "02 Jun 2026", "Registered Name": "Eleanor J. Whitfield" },
        },
        {
          fileName: "claim_form.pdf",
          classifiedType: "Claim Form",
          confidence: 0.96,
          fields: { "Date of Death (as stated)": "02 Jun 2026", "Claimant Name": "David Whitfield" },
        },
      ],
      findings: [],
      resolution: null,
      activityLog: [
        { timestamp: "2026-06-30T14:40:00", actor: "System", action: "Request received" },
        { timestamp: "2026-07-01T08:20:00", actor: "System", action: "Analysis completed — checklist incomplete" },
      ],
    },
    {
      id: "REQ-PSO-2210",
      type: "Pension Sharing Order",
      memberRef: "MBR-552390",
      receivedAt: "2026-06-27T10:05:00",
      analysisStatus: "Analyzed",
      documents: [
        {
          fileName: "pension_sharing_order.pdf",
          classifiedType: "Court Sealed Pension Sharing Order",
          confidence: 0.94,
          fields: { "Petitioner": "S. Whitmore", "Respondent": "K. Whitmore", "Share %": "45%" },
        },
        {
          fileName: "decree_absolute.pdf",
          classifiedType: "Decree Absolute / Final Order",
          confidence: 0.9,
          fields: { "Petitioner": "S. Witmore", "Case Ref": "FD2026-00812" },
        },
        {
          fileName: "member_id.pdf",
          classifiedType: "Member ID Verification",
          confidence: 0.93,
          fields: { "Name on ID": "S. Whitmore" },
        },
      ],
      findings: [
        {
          category: "Validation",
          description:
            "Petitioner name spelled 'S. Whitmore' on the Pension Sharing Order but 'S. Witmore' on the Decree Absolute.",
        },
      ],
      resolution: null,
      activityLog: [
        { timestamp: "2026-06-27T10:05:00", actor: "System", action: "Request received" },
        { timestamp: "2026-06-28T09:41:00", actor: "System", action: "Analysis completed — 1 finding raised" },
      ],
    },
    {
      id: "REQ-POA-3305",
      type: "Power of Attorney",
      memberRef: "MBR-664021",
      receivedAt: "2026-07-01T08:55:00",
      analysisStatus: "Analyzed",
      documents: [
        {
          fileName: "poa_deed.pdf",
          classifiedType: "Power of Attorney Deed",
          confidence: 0.89,
          fields: { "Donor": "Harold Bennett", "Attorney": "Susan Bennett" },
        },
        {
          fileName: "attorney_id.pdf",
          classifiedType: "Attorney Proof of ID",
          confidence: 0.92,
          fields: { "Name on ID": "Susan Bennett" },
        },
      ],
      findings: [],
      resolution: null,
      activityLog: [
        { timestamp: "2026-07-01T08:55:00", actor: "System", action: "Request received" },
        { timestamp: "2026-07-01T15:10:00", actor: "System", action: "Analysis completed — checklist incomplete" },
      ],
    },
    {
      id: "REQ-BDC-1187",
      type: "Bank Detail Change",
      memberRef: "MBR-330871",
      receivedAt: "2026-07-01T13:20:00",
      analysisStatus: "Analyzed",
      documents: [
        {
          fileName: "bank_change_form.pdf",
          classifiedType: "Bank Detail Change Form",
          confidence: 0.96,
          fields: { "New Sort Code": "20-11-67", "New Account No.": "XXXX5521" },
        },
        {
          fileName: "voided_cheque.pdf",
          classifiedType: "Proof of Bank Account",
          confidence: 0.88,
          fields: { "Account Name": "T. Okafor" },
        },
        {
          fileName: "member_id.pdf",
          classifiedType: "Member ID Verification",
          confidence: 0.95,
          fields: { "Name on ID": "T. Okafor" },
        },
      ],
      findings: [
        {
          category: "Forensic",
          description:
            "Voided cheque image shows metadata indicating the file was edited after its stated issue date.",
        },
      ],
      resolution: null,
      activityLog: [
        { timestamp: "2026-07-01T13:20:00", actor: "System", action: "Request received" },
        { timestamp: "2026-07-02T10:02:00", actor: "System", action: "Analysis completed — 1 finding raised" },
      ],
    },
    {
      id: "REQ-BDC-1188",
      type: "Bank Detail Change",
      memberRef: "MBR-330902",
      receivedAt: "2026-07-02T09:30:00",
      analysisStatus: "Analyzed",
      documents: [
        {
          fileName: "bank_change_form.pdf",
          classifiedType: "Bank Detail Change Form",
          confidence: 0.97,
          fields: { "New Sort Code": "04-00-12", "New Account No.": "XXXX8830" },
        },
        {
          fileName: "bank_letter.pdf",
          classifiedType: "Proof of Bank Account",
          confidence: 0.94,
          fields: { "Account Name": "R. Fitzgerald" },
        },
        {
          fileName: "member_id.pdf",
          classifiedType: "Member ID Verification",
          confidence: 0.96,
          fields: { "Name on ID": "R. Fitzgerald" },
        },
      ],
      findings: [],
      resolution: null,
      activityLog: [
        { timestamp: "2026-07-02T09:30:00", actor: "System", action: "Request received" },
        { timestamp: "2026-07-02T16:45:00", actor: "System", action: "Analysis completed — no findings" },
      ],
    },
    {
      id: "REQ-DC-4419",
      type: "Death Claim",
      memberRef: "MBR-771204",
      receivedAt: "2026-07-02T11:15:00",
      analysisStatus: "Not Started",
      documents: [
        {
          fileName: "death_certificate.pdf",
          classifiedType: "Death Certificate",
          confidence: 0.95,
          fields: { "Date of Death": "18 Jun 2026", "Registered Name": "Margaret L. Chen" },
        },
        {
          fileName: "claim_form.pdf",
          classifiedType: "Claim Form",
          confidence: 0.93,
          fields: { "Date of Death (as stated)": "18 Jun 2026", "Claimant Name": "Peter Chen" },
        },
        {
          fileName: "beneficiary_id.pdf",
          classifiedType: "Beneficiary Proof of ID",
          confidence: 0.9,
          fields: { "Name on ID": "Peter Chen" },
        },
      ],
      findings: [],
      resolution: null,
      activityLog: [{ timestamp: "2026-07-02T11:15:00", actor: "System", action: "Request received" }],
    },
    {
      id: "REQ-PSO-2211",
      type: "Pension Sharing Order",
      memberRef: "MBR-552441",
      receivedAt: "2026-07-02T15:05:00",
      analysisStatus: "Not Started",
      documents: [
        {
          fileName: "pension_sharing_order.pdf",
          classifiedType: "Court Sealed Pension Sharing Order",
          confidence: 0.92,
          fields: { "Petitioner": "L. Adeyemi", "Share %": "50%" },
        },
      ],
      findings: [],
      resolution: null,
      activityLog: [{ timestamp: "2026-07-02T15:05:00", actor: "System", action: "Request received" }],
    },
    {
      id: "REQ-POA-3306",
      type: "Power of Attorney",
      memberRef: "MBR-664077",
      receivedAt: "2026-07-03T07:40:00",
      analysisStatus: "Not Started",
      documents: [
        {
          fileName: "poa_deed.pdf",
          classifiedType: "Power of Attorney Deed",
          confidence: 0.9,
          fields: { "Donor": "Alice Munroe", "Attorney": "James Munroe" },
        },
        {
          fileName: "attorney_id.pdf",
          classifiedType: "Attorney Proof of ID",
          confidence: 0.91,
          fields: { "Name on ID": "James Munroe" },
        },
        {
          fileName: "opg_certificate.pdf",
          classifiedType: "OPG Registration Certificate",
          confidence: 0.89,
          fields: { "Registration No.": "OPG-88213" },
        },
      ],
      findings: [],
      resolution: null,
      activityLog: [{ timestamp: "2026-07-03T07:40:00", actor: "System", action: "Request received" }],
    },
    {
      id: "REQ-BDC-1189",
      type: "Bank Detail Change",
      memberRef: "MBR-330955",
      receivedAt: "2026-07-03T08:10:00",
      analysisStatus: "Not Started",
      documents: [
        {
          fileName: "bank_change_form.pdf",
          classifiedType: "Bank Detail Change Form",
          confidence: 0.95,
          fields: { "New Sort Code": "30-90-01", "New Account No.": "XXXX2246" },
        },
      ],
      findings: [],
      resolution: null,
      activityLog: [{ timestamp: "2026-07-03T08:10:00", actor: "System", action: "Request received" }],
    },
    {
      id: "REQ-DC-4410",
      type: "Death Claim",
      memberRef: "MBR-770887",
      receivedAt: "2026-06-24T09:00:00",
      analysisStatus: "Analyzed",
      documents: [
        {
          fileName: "death_certificate.pdf",
          classifiedType: "Death Certificate",
          confidence: 0.97,
          fields: { "Date of Death": "01 Jun 2026", "Registered Name": "Frank O. Doyle" },
        },
        {
          fileName: "claim_form.pdf",
          classifiedType: "Claim Form",
          confidence: 0.96,
          fields: { "Date of Death (as stated)": "01 Jun 2026", "Claimant Name": "Anne Doyle" },
        },
        {
          fileName: "beneficiary_id.pdf",
          classifiedType: "Beneficiary Proof of ID",
          confidence: 0.94,
          fields: { "Name on ID": "Anne Doyle" },
        },
      ],
      findings: [],
      resolution: {
        decision: "Approved & Processed",
        comment: "Checklist complete, no findings. Processed as standard.",
        actor: "J. Whitcombe",
        timestamp: "2026-06-25T10:30:00",
      },
      activityLog: [
        { timestamp: "2026-06-24T09:00:00", actor: "System", action: "Request received" },
        { timestamp: "2026-06-24T16:20:00", actor: "System", action: "Analysis completed — no findings" },
        {
          timestamp: "2026-06-25T10:30:00",
          actor: "J. Whitcombe",
          action: "Approved & Processed",
          comment: "Checklist complete, no findings. Processed as standard.",
        },
      ],
    },
    {
      id: "REQ-PSO-2205",
      type: "Pension Sharing Order",
      memberRef: "MBR-552260",
      receivedAt: "2026-06-23T11:30:00",
      analysisStatus: "Analyzed",
      documents: [
        {
          fileName: "pension_sharing_order.pdf",
          classifiedType: "Court Sealed Pension Sharing Order",
          confidence: 0.9,
          fields: { "Petitioner": "M. Okoye", "Share %": "38%" },
        },
        {
          fileName: "decree_absolute.pdf",
          classifiedType: "Decree Absolute / Final Order",
          confidence: 0.88,
          fields: { "Case Ref": "FD2026-00701" },
        },
        {
          fileName: "member_id.pdf",
          classifiedType: "Member ID Verification",
          confidence: 0.93,
          fields: { "Name on ID": "M. Okoye" },
        },
      ],
      findings: [
        {
          category: "Forensic",
          description: "Court seal on the Pension Sharing Order does not match the expected registrar stamp layout.",
        },
      ],
      resolution: {
        decision: "Escalated to Investigation Team",
        comment: "Seal irregularity referred for specialist review before proceeding.",
        actor: "R. Nakamura",
        timestamp: "2026-06-26T09:15:00",
      },
      activityLog: [
        { timestamp: "2026-06-23T11:30:00", actor: "System", action: "Request received" },
        { timestamp: "2026-06-24T09:05:00", actor: "System", action: "Analysis completed — 1 finding raised" },
        {
          timestamp: "2026-06-26T09:15:00",
          actor: "R. Nakamura",
          action: "Escalated to Investigation Team",
          comment: "Seal irregularity referred for specialist review before proceeding.",
        },
      ],
    },
    {
      id: "REQ-POA-3298",
      type: "Power of Attorney",
      memberRef: "MBR-663890",
      receivedAt: "2026-06-22T14:00:00",
      analysisStatus: "Analyzed",
      documents: [
        {
          fileName: "poa_deed.pdf",
          classifiedType: "Power of Attorney Deed",
          confidence: 0.91,
          fields: { "Donor": "Grace Halloway", "Attorney": "Ian Halloway" },
        },
      ],
      findings: [],
      resolution: {
        decision: "Sent Request to Member",
        comment: "Attorney Proof of ID and OPG Registration Certificate still outstanding.",
        actor: "System",
        timestamp: "2026-06-23T08:00:00",
      },
      activityLog: [
        { timestamp: "2026-06-22T14:00:00", actor: "System", action: "Request received" },
        { timestamp: "2026-06-22T17:40:00", actor: "System", action: "Analysis completed — checklist incomplete" },
        {
          timestamp: "2026-06-23T08:00:00",
          actor: "S. Adams",
          action: "Sent Request to Member",
          comment: "Attorney Proof of ID and OPG Registration Certificate still outstanding.",
        },
      ],
    },
  ];
}

/* ---------- Derived status logic ---------- */

function getMissingDocuments(request) {
  const required = CHECKLISTS[request.type] || [];
  const receivedTypes = request.documents.map((d) => d.classifiedType);
  return required.filter((doc) => !receivedTypes.includes(doc.name)).map((doc) => doc.name);
}

function computeStatus(request) {
  if (request.resolution) return "Resolved";
  if (request.analysisStatus === "Not Started") return "Pending Analysis";
  if (request.analysisStatus === "Analyzing") return "Analyzing";
  const missing = getMissingDocuments(request);
  if (missing.length > 0) return "Needs Information";
  if (request.findings && request.findings.length > 0) return "Needs Review";
  return "Ready to Process";
}

function getStatusMeta(status) {
  return STATUS_META[status] || { tone: "neutral", label: status };
}

/* ---------- Store (localStorage-backed) ---------- */

const Store = {
  load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = seedRequests();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      const seeded = seedRequests();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
  },

  save(requests) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
  },

  getAll() {
    return this.load();
  },

  getById(id) {
    return this.load().find((r) => r.id === id) || null;
  },

  update(id, patch) {
    const requests = this.load();
    const idx = requests.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    requests[idx] = { ...requests[idx], ...patch };
    this.save(requests);
    return requests[idx];
  },
};

/* ---------- Aggregate helpers (FR-02) ---------- */

function computeCounts(requests) {
  const withStatus = requests.map((r) => computeStatus(r));
  return {
    total: requests.length,
    pendingAnalysis: withStatus.filter((s) => s === "Pending Analysis").length,
    needsReview: withStatus.filter((s) => s === "Needs Review").length,
    needsInformation: withStatus.filter((s) => s === "Needs Information").length,
  };
}

function computeTypeBreakdown(requests) {
  return REQUEST_TYPES.map((type) => ({
    type,
    count: requests.filter((r) => r.type === type).length,
  }));
}

function formatTimestamp(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) +
    " " +
    d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}
