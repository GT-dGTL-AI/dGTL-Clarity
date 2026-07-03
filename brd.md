# Business Requirements Document
## dGTL Clarity — Document & Correspondence Intelligence Platform
### Prepared for: MUFG Retirement Solutions | Prepared by: Grant Thornton Bharat LLP, dGTL Practice

---

**Document Control**

| Field | Detail |
|---|---|
| Document Title | BRD — dGTL Clarity: Document & Correspondence Intelligence Platform |
| Version | 1.0 (Demo Build) |
| Client | MUFG Retirement Solutions |
| Prepared By | dGTL Practice, Grant Thornton Bharat LLP |
| Purpose of Version | Client demonstration build — functional walkthrough of target-state capability |
| Status | Draft for Review |

---

## 1. Executive Summary

- MUFG Retirement Solutions receives high volumes of member correspondence — death claims, pension sharing orders, power of attorney instructions, and bank detail changes — each requiring document collection, classification, cross-checking, and a processing decision.
- Today, this intake is manually triaged: staff open each document, identify its type, check it against a required checklist, look for inconsistencies, and draft follow-up correspondence where documents are missing.
- **dGTL Clarity** is a proposed AI-enabled platform that automates document classification, checklist validation, consistency checking, and first-draft member correspondence — leaving the final decision with a human analyst.
- This document describes the business requirements underlying the demo build shown to MUFG stakeholders, and the target-state requirements for a production rollout.
- The demo build uses synthetic, non-production data to illustrate platform behaviour end-to-end.

---

## 2. Business Context & Problem Statement

- Retirement services intake spans four request types today: Death Claim, Pension Sharing Order, Power of Attorney, and Bank Detail Change.
- Each request type carries a distinct document checklist (e.g., a Death Claim requires a Death Certificate, Claim Form, and Beneficiary Proof of ID).
- Manual triage introduces three recurring problems:
  1. **Inconsistent turnaround** — checklist completeness is checked manually, delaying cases with missing documents.
  2. **Inconsistency detection is manual** — cross-document mismatches (e.g., a date of death that differs between a Claim Form and a Death Certificate, or a beneficiary name spelt differently across documents) rely on an analyst noticing them.
  3. **Correspondence drafting is repetitive** — requests for missing documents are drafted from scratch for every case.
- The business need is a system that pre-processes every inbound request, surfaces a clear recommendation, and routes only genuine decisions to human analysts.

---

## 3. Objectives

1. Reduce manual document review effort by classifying and extracting key fields automatically on receipt.
2. Flag checklist gaps automatically and generate the member follow-up correspondence in draft form.
3. Surface cross-document and consistency anomalies for analyst attention, rather than requiring analysts to find them unprompted.
4. Give analysts a single decision point per case — approve, confirm and proceed, escalate, or send an information request — with full context on one screen.
5. Provide leadership visibility into intake volume and case status through a live queue view.

---

## 4. Scope

### 4.1 In Scope (Demo Build)

- Request Queue view showing all inbound requests, document counts, and status.
- Document-level classification and key field extraction, displayed per document with a confidence score.
- Checklist view per request type, showing received vs. required documents.
- Consistency and cross-document checks, surfaced as plain-language findings.
- Auto-drafted member correspondence for incomplete requests.
- A "Needs Attention" workspace consolidating every processed request awaiting a decision.
- Three analyst decision paths: approve & process, confirm & proceed / escalate to investigation, and send information request.
- Case activity log capturing analyst comments and the action taken.

### 4.2 Out of Scope (Demo Build)

- Live integration with core administration, imaging, or case management systems.
- Live OCR, classification, or language-model inference — the demo uses pre-scripted outputs against a fixed data set to illustrate expected system behaviour.
- Member-facing portal or automated email dispatch.
- Role-based access control and multi-user case assignment.
- Multi-language document support.

### 4.3 Target State (Future Phases)

- Live document ingestion from email, portal, and scanning channels.
- Production OCR and LLM-based classification, extraction, and anomaly detection.
- Automated dispatch of member correspondence upon analyst approval.
- Case assignment, SLA tracking, and management dashboards.
- Configurable checklist rules per request type, editable by business users without engineering support.

---

## 5. Stakeholders

| Role | Interest |
|---|---|
| MUFG Retirement Solutions — Operations Leadership | Faster, more consistent case turnaround |
| MUFG Retirement Solutions — Processing Analysts | Primary system users; need clear, low-friction decisions |
| MUFG Retirement Solutions — Risk & Compliance | Assurance that inconsistencies are caught and escalated, not auto-approved |
| Grant Thornton — dGTL Practice | Solution design, build, and delivery |
| Grant Thornton — Engagement Director | Client-facing demo presentation and roadmap sign-off |

---

## 6. User Roles

| Role | Description | Key Actions |
|---|---|---|
| Processing Analyst | Reviews AI-classified requests and takes the final decision | Approve, confirm, escalate, send information request, add comments |
| Operations Lead | Monitors queue volume and case status | View queue, view Needs Attention workspace |
| Investigation Team | Receives escalated cases with flagged inconsistencies | Receives case handoff (future phase) |

---

## 7. Functional Requirements

### 7.1 Request Queue

| ID | Requirement |
|---|---|
| FR-01 | System shall display all inbound requests with request ID, type, member reference, document count, received timestamp, and status. |
| FR-02 | System shall show live counts of total requests, pending analysis, requests needing review, and requests needing more information. |
| FR-03 | User shall be able to trigger analysis on a single request or on all pending requests in one action. |
| FR-04 | System shall show a step-by-step progress indicator while a request is being analysed. |

### 7.2 Document Classification & Extraction

| ID | Requirement |
|---|---|
| FR-05 | System shall classify each received document against a known document type (e.g., Death Certificate, Claim Form, Proof of ID). |
| FR-06 | System shall display a confidence score against each classified document. |
| FR-07 | System shall extract and display key fields relevant to each document type (e.g., date of death, claim amount, account name). |

### 7.3 Checklist Validation

| ID | Requirement |
|---|---|
| FR-08 | System shall maintain a required-document checklist per request type. |
| FR-09 | System shall compare received documents against the checklist and flag missing items. |
| FR-10 | Where documents are missing, system shall auto-generate a draft member email listing the outstanding items. |

### 7.4 Consistency & Anomaly Checks

| ID | Requirement |
|---|---|
| FR-11 | System shall check for factual inconsistencies across documents within the same request (e.g., mismatched dates, name spelling differences). |
| FR-12 | System shall check submitted documents for structural or formatting irregularities relative to known issuing formats (e.g., seal, layout, or metadata inconsistencies). |
| FR-13 | System shall present each finding in plain language with a category tag (e.g., Validation, Forensic). |
| FR-14 | System shall never auto-approve a request with an open finding — findings always route to manual decision. |

### 7.5 Case Decisioning

| ID | Requirement |
|---|---|
| FR-15 | For requests with no findings and a complete checklist, system shall present a single "approve & process" action. |
| FR-16 | For requests with findings, system shall present "confirm & proceed" and "escalate to investigation team" actions. |
| FR-17 | For requests with missing documents, system shall present a "send request to member" action against the drafted email. |
| FR-18 | User shall be able to add a free-text comment before finalising any decision. |
| FR-19 | System shall log the decision and any comment against the request as a permanent case record. |

### 7.6 Needs Attention Workspace

| ID | Requirement |
|---|---|
| FR-20 | System shall consolidate all analysed requests awaiting a decision into a single workspace. |
| FR-21 | Workspace shall show resolved requests with their final outcome for reference. |

---

## 8. Non-Functional Requirements

| Category | Requirement |
|---|---|
| Usability | Single-screen decisioning — analyst should not need to navigate away from a case to act on it. |
| Performance | Analysis feedback shall begin rendering within 2 seconds of being triggered. |
| Transparency | Every AI-driven finding shall be shown in plain language, never as a black-box score alone. |
| Extensibility | Request types and checklists shall be configurable without a full system rebuild. |
| Data Handling | Production build shall process member documents in line with MUFG's data protection and retention standards. |
| Availability | Target 99.5% uptime for production deployment (demo build excluded). |

---

## 9. Solution Architecture (Target State)

- **Ingestion layer**: email, portal, and scanned-document intake, converted to a standard document object.
- **OCR & classification layer**: extracts text and classifies each document against the request-type taxonomy, powered by a large language model (LLM) API for classification and field extraction.
- **Consistency engine**: cross-references extracted fields across documents within a request and flags discrepancies, also LLM-assisted for natural-language finding generation.
- **Correspondence engine**: generates draft member communications using an LLM API, templated to the firm's tone of voice.
- **Decision & case layer**: presents findings to the analyst, captures the decision, and logs case activity.
- **Presentation layer**: built to the dGTL Pulse design system (Grant Thornton's proprietary product UI standard) for visual and interaction consistency across dGTL-built platforms.

> **Note on this build**: the version presented to MUFG is a demo build. All screens, workflows, and decision paths reflect the target-state design. Document classification, field extraction, consistency findings, and correspondence drafts are pre-configured against a fixed illustrative data set rather than generated by live OCR or LLM inference, so that the walkthrough is fully repeatable in a client setting. Production rollout requires live integration of the OCR, LLM, and case-management layers described above.

---

## 10. UI/UX Requirements

- Visual design shall follow the **dGTL Pulse** design system: navy-and-neutral palette, monospace data labels, pill-style status chips, and a fixed left-navigation shell.
- Status shall always be colour-coded consistently: green (ready to process), amber (more information needed), red (needs review).
- Every AI output (classification, extraction, finding) shall be shown with its confidence or basis, never as an unexplained final answer.
- Draft correspondence shall always be editable/reviewable before being marked as sent.

---

## 11. Data Requirements

- Request types supported: Death Claim, Pension Sharing Order, Power of Attorney, Bank Detail Change.
- Each request record: request ID, type, member reference, received timestamp, associated documents, checklist status, findings, resolution status, activity log.
- Each document record: file name, classified type, confidence score, extracted key-value fields.

---

## 12. Success Metrics (Target State)

| Metric | Target |
|---|---|
| Time from document receipt to analyst-ready case | Reduce by 60–70% vs. current manual triage |
| Missing-document follow-up drafting time | Reduce to near-zero (auto-drafted) |
| Cross-document inconsistencies caught pre-decision | Increase detection rate vs. manual baseline |
| Analyst decisions requiring re-work | Reduce via complete, single-screen case context |

---

## 13. Assumptions & Constraints

- Demo build data is entirely synthetic; no live MUFG member data is used or required for the client walkthrough.
- Production LLM usage will require MUFG data residency, security, and vendor approval sign-off before any live document is processed.
- Checklist rules in this version are illustrative; final checklists will be validated against MUFG's actual policy documents in a subsequent phase.
- Escalation routing ("investigation team") is shown as a status change in this build; live case handoff/integration is a future-phase requirement.

---

## 14. Roadmap (Indicative)

| Phase | Scope |
|---|---|
| Phase 1 (this demo) | Functional walkthrough on synthetic data, dGTL Pulse UI, all workflows demonstrated end-to-end |
| Phase 2 | Live OCR and LLM integration, sandboxed against a limited real document set |
| Phase 3 | Case management integration, correspondence dispatch, role-based access |
| Phase 4 | Full production rollout with SLA monitoring and configurable checklist administration |

---

## 15. Glossary

| Term | Definition |
|---|---|
| Request | A single inbound member instruction (e.g., a death claim) with one or more supporting documents |
| Finding | A system-identified inconsistency or irregularity requiring analyst attention |
| Checklist | The set of documents required to process a given request type |
| Needs Attention | The workspace consolidating all analysed requests pending an analyst decision |

---

*Prepared by the dGTL Practice, Grant Thornton Bharat LLP, for client presentation purposes.*