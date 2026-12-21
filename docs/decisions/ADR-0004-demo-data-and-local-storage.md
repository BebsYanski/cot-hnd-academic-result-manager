# ADR-0004 — Fictional demo data and browser local storage

- **Status:** Accepted
- **Date:** 2026-12-21

## Context

The prototype must be immediately explorable without a backend or real records, while still demonstrating every state of the workflow (missing marks, invalid marks, submitted, approved, published, draft vs official transcripts, excluded reports, imports). It must also persist work across reloads and be safe to publish publicly.

## Decision

- Seed the application from a hand-written synthetic dataset in `apps/desktop/src/shared/demoData.ts`: 7 departments, 54 invented students across levels/departments, 8 courses including a transversal course and an EPS course, seeded marks covering complete/missing/invalid rows, seeded workflow states, 5 sessions and fictional activity entries.
- Use a constant demo actor `"You (Academic Administrator)"`; seeded historical stamps may name a fictional Head of Department to demonstrate the ledger.
- Persist the whole `AppState` as JSON under `localStorage["srm:v1"]` with a 450 ms debounce; show save state in the top bar. Validate stored data structurally on load (`isAppState`) and fall back to the demo seed if invalid.
- Provide JSON backup download and validated, confirmed restore, plus "Reset demo data".
- Do not persist routing or undo history; undo is session-only (40 snapshots).

## Consequences

- The prototype is stateless from a server perspective, private by construction and trivial to demo (`npm run dev` or a static build).
- State is per-browser-profile; switching browsers or clearing site data resets to the demo seed. The UI states this and backups provide a manual transfer path.
- `localStorage` is not encrypted or multi-user; it is explicitly not for real records until Tauri + SQLite adds access control and encryption.
- Replacing the persistence adapter with SQLite later does not affect screens or domain code.
