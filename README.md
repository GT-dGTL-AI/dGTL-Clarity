# dGTL Clarity

**dGTL Clarity** is a document and correspondence intelligence platform for retirement services intake. Every inbound member request — a Death Claim, Pension Sharing Order, Power of Attorney, or Bank Detail Change — arrives with its own supporting documents. Traditionally, staff open each document by hand, work out what it is, check it against a required checklist, look for inconsistencies, and draft follow-up letters where something is missing.

dGTL Clarity automates the parts of that process that are repetitive and error-prone — classification, checklist validation, consistency checking, and first-draft correspondence — and leaves the final decision with a human analyst. The analyst always sees the full case on one screen and always makes the call.

This is a demo build: analysis runs against a fixed, synthetic data set (built with plain HTML, CSS, and vanilla JavaScript) to illustrate how the platform behaves end-to-end, rather than live document scanning or model inference. A production rollout would connect this same workflow to live OCR, LLM-based classification, and a case management system.

## Application structure

| Page | Purpose |
|---|---|
| Dashboard | Live intake counts and a quick view of recent requests and volume by type |
| Request Queue | All inbound requests, with filtering, single/bulk analysis, and drill-in to each case |
| Case Details | Document classification, checklist, findings, draft correspondence, and the decision panel — all on one screen |
| Needs Attention | Every analysed request awaiting a decision, plus resolved cases for reference |
| Analytics | Volume, findings, and decision-outcome breakdowns, with click-through plain-language insight |

## How this helps with fraud detection

Every request is checked two ways before it ever reaches an analyst: for **factual consistency** across its documents, and for **structural irregularities** in the documents themselves.

- **Cross-document consistency checks.** The same fact — a date of death, a beneficiary's name — is compared across every document in a request. A date that differs between a Claim Form and a Death Certificate, or a name spelled two different ways, is exactly the kind of discrepancy that is easy for a busy analyst to miss and easy for a fraudulent or altered submission to hide behind.
- **Structural and formatting checks.** Documents are also checked against the layout, seal, and metadata patterns expected from their issuing authority. A certificate with an unrecognised seal, or a file whose metadata shows it was edited after its stated issue date, is flagged as a "Forensic" finding rather than a routine "Validation" one.
- **Nothing is ever auto-approved with an open finding.** This is a hard rule, not a setting: any request with an unresolved finding is routed to a human decision. The system can surface a concern, but it can never wave one through.
- **Escalation, not silent approval.** When a finding looks serious enough, the analyst can escalate the case to the Investigation Team instead of proceeding — a dedicated path that exists specifically for cases that need specialist scrutiny.
- **A permanent, auditable trail.** Every finding, every decision, and every analyst comment is logged against the case for good. If a decision is ever questioned later, the full reasoning is already on record.

The goal isn't to replace judgement with a black box — it's to make sure every request gets the same level of scrutiny, and that nothing suspicious slips through simply because a human reviewer was moving quickly.

## Benefits of using dGTL Clarity

- **Faster case turnaround** — classification, extraction, and checklist checks that used to take manual review time now happen the moment analysis is triggered.
- **Consistent scrutiny** — every request is checked against the same rules, every time, regardless of how busy or experienced the reviewer is.
- **Nothing surfaces unprompted** — findings are pushed to the analyst instead of relying on someone noticing a mismatch buried across several documents.
- **Single-screen decisions** — documents, checklist, findings, and the decision itself all live on one case screen, with no piecing context together across systems.
- **Less repetitive drafting** — follow-up correspondence for missing documents is auto-drafted and ready for the analyst to review and send.
- **Leadership visibility** — queue volume, findings, and decision outcomes are visible in one place, rather than locked inside individual case files.
- **Compliance assurance** — Risk and Compliance get a system that escalates and logs irregularities rather than quietly approving around them.
- **Full case history** — every decision and comment is permanently logged, giving a defensible record for any case revisited later.

## Running it

This is a static, dependency-free app — no build step or server required. Open `index.html` in a browser to start at the Dashboard.
