# ADR-0005 — Explicit, stamped approval and publication workflow

- **Status:** Accepted
- **Date:** 2026-12-21

## Context

The brief requires the results lifecycle **Draft → Validation → Review → Approval → Publication** with explicit confirmation before approval/publication, actor/date stamping and no silent overwriting. The legacy Excel process had no enforced stages: marks could be changed at any time and a workbook could be shared as "final" without a trace. The prototype has one configured user and no authentication, so roles cannot be enforced technically.

## Decision

1. Model workflow per course as three monotonic flags (`submitted`, `approved`, `published`) plus an actor/timestamp stamp for each transition.
2. Derive the visible **entry status** (`Not Started`, `In Progress`, `Completed`, `Needs Attention`, `Submitted for Review`, `Approved`) and **result stage** (`Draft`, `Validation`, `Review`, `Approved`, `Published`) in `@srm/core` — never store them as free-text.
3. Guard transitions:
   - Submit only when every registered student has a complete, valid CA and exam.
   - Approve only when submitted and still complete/valid.
   - Publish only when approved.
   - Submitted and approved marksheets are **locked** against edits, pastes and imports.
4. Require an explicit confirmation dialog for Approve and Publish that names the course and states the consequence; the dialog can be cancelled with no change.
5. Stamp every transition with the current actor and ISO timestamp, show the approval ledger on Results & Transcripts, and log it in activity and a toast.
6. Approved courses feed official reports; transcripts become Official only when every included course is published. Undo still restores prior marksheets, and the undo itself is logged.

## Consequences

- Users cannot accidentally publish incomplete or unapproved results, and every status is explainable.
- A single-user prototype cannot prevent the one user from doing all three steps; real separation of duties requires roles/authentication, planned with the Tauri release.
- The monotonic flags suit the demo's single active-session workspace; the future SQLite schema replaces them with an append-only `workflow_events` ledger scoped to a session offering.
