# Academic Results Manager — UB College of Technology (HND)

A desktop-first, local-first prototype for managing HND academic results at the University of Buea College of Technology: from CA (/30) and Exam (/70) mark entry, through validation, review, approval and publication, to official transcripts, reports and Excel import/export.

> **Prototype v0.1.0 — fictional demonstration data only.** Every student name, matricule, e-mail, phone number and mark in this repository is invented. Real legacy workbooks are **not** part of this repository (see [Privacy](#privacy--data)).

---

## What is in this repository

| Area | Path | Contents |
| --- | --- | --- |
| Working prototype | [`apps/desktop`](apps/desktop) | React 18 + Vite + TypeScript + Tailwind CSS v4 application with all 12 screens |
| Domain core | [`packages/core`](packages/core) | Pure TypeScript grading, GPA, validation, workflow and import rules with unit tests |
| Design references | [`design`](design) | Stitch v0/v1/v2 visual designs and Magic Patterns v1/v2 interaction exports (original inputs) |
| Documentation | [`docs`](docs) | Audit, design, architecture, data model, migration guide and Architecture Decision Records |
| Product brief | [`instructions.md`](instructions.md) | Original requirements brief the prototype was built against |
| Private archive | `legacy/` | **Excluded from this repo** (`.gitignore`). Contains real, sensitive legacy workbooks. |

### Feature highlights

- **12 connected screens** in a navy-sidebar / white-card desktop layout: Dashboard, Academic Sessions, Students, Departments & Programmes, Courses, Mark Entry, Results & Transcripts, Reports & Statistics, Import & Export, Communication, Settings & Backup, Help & Support.
- **Excel-like mark entry**: type CA (/30) and Exam (/70); total, grade, grade points and status are calculated live. Enter/↑/↓ move between rows in the same column. Paste a block copied from Excel (two columns, many rows) and get a summary of what was applied or ignored. Undo the last change from the top bar or the Mark Entry toolbar.
- **Blank ≠ zero**: a blank CA or exam cell stays *missing* and is never silently treated as 0 or graded F. Out-of-range marks are flagged *invalid*; nothing can be submitted until every registered student has a complete, valid mark.
- **Explicit, stamped workflow**: `Draft → Validation → Review → Approval → Publication`. Approval and publication require a confirmation dialog, lock the marksheet against edits, and are stamped with the actor, date and time in an approval ledger.
- **Approved-only reporting**: Reports & Statistics use only approved courses; unapproved courses are visibly listed as excluded and will appear automatically once approved.
- **Transcripts**: single-student preview, printable / Save as PDF, and bulk preview for a whole department and level. Transcripts are watermarked **DRAFT** until every listed result is approved and published; then they become **Official**. Incomplete courses are flagged as Pending and excluded from a provisional GPA.
- **Guided Excel import wizard**: upload `.xlsx`, `.xls` or `.csv` (or try the built-in sample file with deliberate mistakes) → map columns → review a per-row validation preview (will update / unchanged / blocked) → confirm overwrite in a dialog → done. Blocked rows are skipped, never silently imported.
- **Autosave with visible status**: every change is written to browser local storage after a short debounce; the top bar shows `Saving…` / `All changes saved · HH:MM:SS` (or `Autosave off`). Settings & Backup can export a full JSON backup and restore it after validation and confirmation.
- **Future-ready Communication**: Email, WhatsApp and Student Portal templates plus a sample delivery history, clearly marked *Coming soon*; sending is disabled and the "only approved results can be sent" rule is explained on the page.
- **Help & Support**: four-step onboarding, status meanings, keyboard/Excel tips, grading and GPA explanation, FAQ and glossary.

---

## Quick start

Prerequisites: **Node.js 20+** (developed on Node 22) and npm.

```bash
npm install        # installs workspaces (apps/desktop + packages/core)
npm run dev        # start the Vite dev server (http://localhost:5173)
npm run build      # type-check and build the production bundle to apps/desktop/dist
npm run preview    # serve the production build (http://localhost:4173)
npm test           # run the @srm/core domain unit tests (19 tests)
npm run typecheck  # type-check all workspaces
```

All workspace scripts can be run from the repository root. The app is desktop-first (designed at 1280px+), with a responsive sidebar drawer on narrower screens.

### Trying the prototype

1. Open **Mark Entry** → choose `CSN 301 — Computer Networks I` to see missing/invalid marks and keyboard entry, or `CSN 309 — Web Technologies` (empty sheet) to type marks from scratch or paste from Excel.
2. Open **Results & Transcripts** → approve `CSN 303` (currently *Submitted for Review*) via the confirmation dialog, then publish it.
3. Open **Reports & Statistics** → `CSN 303` now appears in official figures; unapproved courses are listed under "Excluded from official statistics".
4. Back on **Results & Transcripts → Transcripts** → publish `EPS 301` (already approved), then select a student from Electrical Power Systems to see an **Official** transcript; `CSN` students show **DRAFT** transcripts.
5. Open **Import & Export** → choose `CSN 309` → *Try a sample file (with mistakes)* → step through the wizard to see blocked rows and the overwrite confirmation.
6. Use **Undo** in the top bar to revert edits or imports; use **Settings & Backup** to download a JSON backup or reset the demo data.

---

## Grading scale (canonical)

The scale is taken from the legacy HND workbooks, the Magic Patterns prototype and the lock in Settings. It is **locked for Admin** in the app.

| Grade | Total mark (/100) | Grade points | Remark | Outcome |
| --- | --- | --- | --- | --- |
| A | 80 – 100 | 4.0 | Excellent | Pass |
| B+ | 70 – 79 | 3.5 | Very good | Pass |
| B | 60 – 69 | 3.0 | Good | Pass |
| C+ | 55 – 59 | 2.5 | Fairly good | Pass |
| C | 50 – 54 | 2.0 | Average | Pass |
| D+ | 45 – 49 | 1.5 | Pass | Pass |
| D | 40 – 44 | 1.0 | Weak pass | Pass |
| F | 0 – 39 | 0.0 | Fail | Fail |

- Total mark = CA (/30) + Exam (/70).
- Quality points per course = grade points × credit value.
- Semester GPA = Σ quality points ÷ Σ credits, using only courses with a complete, valid mark. Incomplete courses are excluded and flagged; the GPA is marked *provisional*.
- Bands are lower bounds, so fractional totals are graded consistently (e.g. 39.5 → F, 79.5 → B+).

Rules live in [`packages/core`](packages/core) and are unit-tested; the UI never re-implements them.

---

## Design and architecture at a glance

- **Visual source of truth:** Stitch v2 design system (`design/stitch/v2/academic_results_manager_design_system.md` and its 12 screen mockups) — adapted Material-3-style tokens: navy `#002046` sidebar, action blue `#0051D5`, canvas `#F4F6F9`, ink `#0D1C2E`, semantic green/amber/red pairs, fonts **Afacad Flux** (display), **Instrument Sans** (UI/body) and **Spline Sans Mono** (matricules, codes, marks).
- **Interaction reference:** Magic Patterns v2 prototype — spreadsheet-style Mark Entry with keyboard navigation and paste, guided import wizard, approval dialogs, transcript preview, settings/backup and help content.
- **Stack:** React 18, Vite 8, TypeScript 5.9, Tailwind CSS 4 (via `@tailwindcss/vite`), lucide-react icons, SheetJS (`xlsx`) for reading Excel/CSV, Vitest for the domain core.
- **Architecture:** npm workspaces monorepo with a pure, framework-free domain package (`@srm/core`) and a React app (`@srm/desktop`). State is held in a React context store (`shared/store.tsx`) and persisted to `localStorage` (`srm:v1`) with a debounced autosave. The app is structured so the UI can later run inside Tauri with SQLite (and an optional server/Postgres sync) without changing domain rules.
- **No backend, no tracking:** the prototype makes no network calls other than loading Google Fonts referenced in `index.html`.

Read more in [`docs/02-architecture.md`](docs/02-architecture.md) and [`docs/03-data-model.md`](docs/03-data-model.md).

---

## Documentation

| Document | Purpose |
| --- | --- |
| [docs/00-audit.md](docs/00-audit.md) | Audit of the brief, design artifacts and legacy workbooks, gap analysis and risks |
| [docs/01-design-decisions.md](docs/01-design-decisions.md) | Design-system tokens, screen mapping (Stitch v2 → Magic Patterns v2 → implementation) and UX decisions |
| [docs/02-architecture.md](docs/02-architecture.md) | Repository structure, module boundaries, state flow, persistence, testing and evolution roadmap |
| [docs/03-data-model.md](docs/03-data-model.md) | Entities, invariants, status derivations, GPA/transcript rules, backup format and future SQL schema |
| [docs/04-legacy-excel-migration.md](docs/04-legacy-excel-migration.md) | What the legacy workbooks contain, data-quality findings, mapping to the new model and migration rules |
| [docs/decisions/](docs/decisions) | Architecture Decision Records (ADR-0001 to ADR-0007) |

### Architecture Decision Records

- [ADR-0001 — Public repository boundary and privacy](docs/decisions/ADR-0001-repository-and-privacy.md)
- [ADR-0002 — Technology stack: React + Vite + TypeScript, local-first](docs/decisions/ADR-0002-technology-stack.md)
- [ADR-0003 — Design synthesis: Stitch v2 visuals, Magic Patterns v2 interactions](docs/decisions/ADR-0003-design-synthesis.md)
- [ADR-0004 — Fictional demo data and browser local storage](docs/decisions/ADR-0004-demo-data-and-local-storage.md)
- [ADR-0005 — Explicit, stamped approval and publication workflow](docs/decisions/ADR-0005-approval-workflow.md)
- [ADR-0006 — Marks validation and import rules](docs/decisions/ADR-0006-marks-validation-and-import.md)
- [ADR-0007 — Communication is future-ready, disabled and approved-only](docs/decisions/ADR-0007-communication-future-ready.md)

---

## Repository layout

```text
school-result-manager/
├── apps/
│   └── desktop/                 # @srm/desktop — React + Vite application
│       ├── index.html           # Loads Afacad Flux, Instrument Sans, Spline Sans Mono
│       ├── vite.config.ts
│       └── src/
│           ├── App.tsx          # StoreProvider + AppShell + 12-screen router
│           ├── index.css        # Tailwind v4 @theme tokens + print CSS
│           ├── main.tsx
│           ├── screens/         # 12 screen components
│           └── shared/          # types, demo data, store, derive, UI primitives, shell, files
├── packages/
│   └── core/                    # @srm/core — pure domain rules (no React/DOM)
│       └── src/
│           ├── grading.ts       # Grade scale, grade/points lookup
│           ├── evaluation.ts    # Mark evaluation: complete / missing / invalid
│           ├── results.ts       # GPA, course statistics
│           ├── workflow.ts      # Entry status + result stage derivation
│           ├── imports.ts       # Normalisation, duplicate detection, range checks, cell parsing
│           └── __tests__/core.test.ts
├── design/
│   ├── stitch/{v0,v1,v2}/       # Stitch exports; v2 is canonical
│   └── magic-patterns/{v1,v2}/  # Magic Patterns exports; v2 is canonical
├── docs/                        # Audit, design, architecture, data model, migration, ADRs
├── legacy/                      # PRIVATE, git-ignored: real legacy workbooks + nested git repo
├── instructions.md              # Original product brief
├── magic_pattern_links.md       # Links to the live Magic Patterns prototypes
├── package.json                 # npm workspaces + root scripts
├── package-lock.json
└── .gitignore
```

---

## Privacy & data

- **This repository contains no real student data.** The demo state in [`apps/desktop/src/shared/demoData.ts`](apps/desktop/src/shared/demoData.ts) is fictional. The 54 demo students, 7 departments, 8 courses, marks, sessions and contact details were invented for the prototype.
- `legacy/meh/` holds real academic records from the original archive (mark sheets, transcripts, rosters). It has its own nested Git repository pointing to a private remote and is **deliberately excluded** from this public repository via `.gitignore`. The migration document describes the *structure* and *data-quality findings* only — never names, matricules or marks.
- In the browser prototype, data is stored only in this browser's `localStorage` under `srm:v1`. Nothing is uploaded. Clearing site data or using another browser starts from the demo state again. Use **Settings & Backup → Create backup** to download a JSON copy.
- The prototype has no authentication and is not intended to hold real records until the desktop/Tauri release adds OS-level access control, encrypted storage/backups and role-based approval permissions.

---

## Roadmap

1. **Tauri desktop shell + SQLite** — wrap `apps/desktop`, replace the local-storage adapter with a SQLite repository, add automatic backups into the configured backup folder, bundle the fonts offline.
2. **Roster & course imports** — reuse the wizard for student lists (`students_upload_*.xlsx`-style columns) and course catalogues, with duplicate-identity review instead of auto-merge.
3. **Session-scoped data** — marksheets tied to `(session, semester, course)` so archived sessions are genuinely read-only history; switching sessions does not overwrite current marks.
4. **Roles & audit** — separate data-entry, head-of-department approval and registrar publication permissions, backed by an append-only audit log (the approval ledger is the first step).
5. **Communication channels** — connect email/WhatsApp/portal providers behind an explicit, approved-only, confirmed send flow with delivery history and retries.
6. **Optional server sync** — PostgreSQL + API for multi-machine access and backups, keeping `@srm/core` as the single source of domain rules.

---

## Credits

- Product brief and requirements: [`instructions.md`](instructions.md).
- Design references: Stitch v0–v2 and Magic Patterns v1–v2 exports in [`design/`](design), including [Magic Patterns prototype links](magic_pattern_links.md).
- Implementation: React, Vite, Tailwind CSS, lucide-react, SheetJS, Vitest.
