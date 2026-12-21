# Architecture

## 1. Overview

Academic Results Manager is a **desktop-first, local-first single-page application**. There is no server and no network request at runtime other than fetching the three Google Fonts declared in `index.html`.

```text
┌─────────────────────────────────────────────────────────────────────┐
│ apps/desktop  (@srm/desktop)                                        │
│                                                                     │
│  App.tsx ── StoreProvider (shared/store.tsx)                        │
│               │  AppState in React state + localStorage (srm:v1)    │
│               │  autosave (450 ms debounce), undo stack, toasts     │
│               ▼                                                     │
│  AppShell.tsx ── sidebar nav, top bar, toasts                       │
│  Router (switch on NavKey) ── 12 screens in src/screens             │
│               │                                                     │
│               ├── shared/ui.tsx      design primitives              │
│               ├── shared/derive.ts   marksheet/transcript views     │
│               ├── shared/files.ts    downloads, CSV, timestamps     │
│               └── shared/demoData.ts fictional seed + validation    │
│                                                                     │
└───────────────────────────────┬─────────────────────────────────────┘
                                │ imports @srm/core (pure TS, no React/DOM)
┌───────────────────────────────▼─────────────────────────────────────┐
│ packages/core  (@srm/core)                                          │
│  grading.ts   scale, gradeFor, gradePointsFor                       │
│  evaluation.ts evaluateMark, summariseEvaluations                   │
│  results.ts   calculateGpa, summariseCourse, formatGpa              │
│  workflow.ts  deriveEntryStatus, deriveResultStage, submit/approve  │
│  imports.ts   normalise IDs, duplicates, ranges, parseMarkCell      │
└─────────────────────────────────────────────────────────────────────┘
```

The domain package is deliberately framework-free so that every rule can be unit-tested and later reused unchanged inside a Tauri shell, a server-side importer or a sync service.

## 2. Repository layout

```text
school-result-manager/
├── apps/desktop/                 # @srm/desktop — React 18 + Vite 8 + Tailwind v4
│   ├── index.html                # fonts + root element
│   ├── vite.config.ts            # @vitejs/plugin-react, @tailwindcss/vite
│   ├── tsconfig.json
│   └── src/
│       ├── main.tsx
│       ├── App.tsx               # providers, shell, 12-way router
│       ├── index.css             # @theme tokens, base, print styles
│       ├── screens/              # one component per sidebar destination
│       └── shared/               # store, demo data, derivations, shell, UI, files, types
├── packages/core/                # @srm/core — pure domain rules + Vitest suite
│   └── src/{grading,evaluation,results,workflow,imports}.ts, index.ts
│       └── __tests__/core.test.ts
├── design/                       # original Stitch & Magic Patterns exports (reference only)
├── docs/                         # this documentation + ADRs
├── legacy/                       # PRIVATE, git-ignored real data archive
├── instructions.md               # product brief
├── magic_pattern_links.md        # hosted prototype links
├── package.json                  # npm workspaces + root scripts
└── package-lock.json
```

`design/magic-patterns/*` are standalone exported prototypes with their own `package.json`; they are **not** npm workspaces and are not built or deployed. `legacy/` is never tracked.

## 3. Module boundaries

| Module | Responsibility | Must not |
| --- | --- | --- |
| `@srm/core/grading` | Canonical grade bands, grade points, pass mark, max marks | Contain UI text beyond short remarks or touch React |
| `@srm/core/evaluation` | Evaluate one `(ca, exam)` pair: `complete` / `missing` / `invalid`, total, grade, points; aggregate counts | Assume blank means zero |
| `@srm/core/results` | Weighted GPA, earned/registered/graded credits, course statistics, grade distribution | Round before presentation |
| `@srm/core/workflow` | Derive entry status and result stage; guard submit/approve eligibility | Store workflow state itself |
| `@srm/core/imports` | Student-number normalisation, duplicate groups, range checks, cell parsing | Read files or know about student names as identifiers |
| `shared/demoData.ts` | Fictional seed (`createInitialState`), structural validator `isAppState`, storage key and actor constants | Contain real data |
| `shared/store.tsx` | State, routing, autosave, undo stack, workflow transitions, toasts | Re-implement grading/evaluation rules |
| `shared/derive.ts` | Join state into view models (`CourseView`, `TranscriptData`) | Mutate state |
| `screens/*` | Presentation and user interaction | Compute grades or validity locally |
| `shared/ui.tsx` | Accessible primitives (buttons, badges, dialogs, fields, tables) | Access the store |

## 4. State management and data flow

`StoreProvider` holds a single `AppState` object in React state and mirrors it in a ref (`stateRef`) for callbacks that need the latest value (workflow transitions, undo snapshots).

```text
user action → screen handler → store action → setState(updater)
                                              │
                        ┌─────────────────────┼───────────────────────┐
                        ▼                     ▼                       ▼
               React re-render        autosave effect        undo snapshot
               (derived views)        (450 ms debounce       (undoStack ref,
                                       → localStorage)        max 40 entries)
```

Store actions:

| Action | Effect |
| --- | --- |
| `go(nav, params?)` | Route change only; routing is ephemeral and not persisted |
| `update(updater, activity?)` | General state update, optional activity entry |
| `setMarks(code, rows, activity)` | Replace one marksheet, pushing an undo snapshot and activity entry |
| `beginMarksEdit(code, label)` | Snapshot marksheets once before a cell-editing session (no state change) |
| `editMarks(code, rows)` | Update marks during a session without snapshotting or logging every keystroke |
| `logActivity(what)` | Debounced activity entry for cell edits/pastes |
| `undo()` | Pop the last snapshot, restore all marksheets, bump `undoNonce` |
| `submitCourse` / `approveCourse` / `publishCourse` | Guarded transition; stamps actor/time |
| `replaceState(next, message?)` | Restore backup or replace workspace; clears undo |
| `resetDemo()` | Remove storage entry, clear undo, reseed fictional demo |

Undo snapshots copy the full `marksheets` map, so an edit, a multi-cell paste and a whole Excel import each undo as one atomic step.

`undoNonce` was added to solve a UI-specific edge case: after clicking Undo, a focused Mark Entry cell must take a fresh snapshot on its next change even if it never lost focus. Mark Entry watches `undoNonce` and resets its local snapshot flag.

## 5. Routing

There is no URL router. `nav: NavKey` and `params: RouteParams` live in the store; `go()` switches the screen and scrolls to the top. `RouteParams` supports pre-selecting a `courseCode` (Mark Entry, Results), a `studentId` (transcripts) and an import `step`. This keeps the prototype simple to run from `file://`-like/native shells later; adding deep links would only require mapping `NavKey` + params to a hash or Tauri route.

## 6. Persistence and autosave

- Key: `localStorage["srm:v1"]` containing JSON `AppState`.
- Every state change schedules a **450 ms debounced** write (skipped when `settings.autosave` is false, in which case the top bar shows `Autosave off` and `beforeunload` warns about unsaved changes).
- Top-bar pill states: `Saving…` → `All changes saved · HH:MM:SS`, or `Autosave off`.
- On load, the stored JSON is validated structurally by `isAppState()`; invalid or corrupt entries are discarded and reset to demo state rather than crashing.
- Backups are JSON downloads of the same `AppState`; restoring validates the file with `isAppState()` and requires confirmation.

The store is the single seam for replacing `localStorage` with SQLite in a Tauri shell: screens already talk only to the store, and the domain rules live in `@srm/core`.

## 7. Excel handling

- **Reading:** SheetJS (`xlsx`) parses `.xlsx`, `.xls` and `.csv` in the browser; the first sheet is read into a matrix, headers are auto-detected and columns auto-mapped (with manual override) in the wizard.
- **Paste:** Mark Entry handles `paste` events directly from `clipboardData` (TSV/CSV), so copying cells from Excel fills a block without going through a file.
- **Writing:** CSV downloads (`marksheet`, template, reports) are generated by `shared/files.ts` using simple escaping and a UTF-8 BOM-free CSV; a marksheet export leaves missing/invalid values blank rather than zero.
- **Bundle note:** `xlsx` accounts for most of the ~700 kB main chunk. This is acceptable for a desktop-first prototype; `ImportExport` can be lazy-loaded with `React.lazy` later if startup size matters.

## 8. Build and test pipeline

| Command | Runs |
| --- | --- |
| `npm run dev` | Vite dev server for `apps/desktop` (port 5173) |
| `npm run build` | `tsc --noEmit && vite build` in `apps/desktop` → `apps/desktop/dist` |
| `npm run preview` | Serves the production build (port 4173) |
| `npm run typecheck` | `tsc --noEmit` across workspaces |
| `npm test` | Vitest suite in `packages/core` (19 tests) |

Production output is static HTML/CSS/JS, so it can be hosted on any static host (useful for demos) as well as wrapped by Tauri.

## 9. Local-first evolution roadmap

1. **Tauri shell + SQLite**: wrap `apps/desktop`, replace the storage adapter inside `shared/store.tsx` with repository calls, bundle fonts locally, add native file dialogs and automatic backup rotation into the configured backup folder.
2. **Session-scoped schema**: key marksheets by `(session, semester, course)` so historical sessions are immutable snapshots; today the workspace represents the active session.
3. **Authentication and roles**: data-entry, head-of-department and registrar permissions with an append-only audit log (the approval ledger is the first piece).
4. **Roster/course import**: reuse the import wizard for `students_upload`-style rosters and course lists with duplicate-identity review.
5. **Communication providers**: plug an email/WhatsApp/portal gateway behind the disabled Communication screen with approved-only checks and delivery tracking.
6. **Optional sync server**: PostgreSQL + API for multi-device access, with `@srm/core` shared by client and server so rules cannot diverge.

## 10. Privacy and security posture

- No real data in the repository; demo data is fictional ([ADR-0001](decisions/ADR-0001-repository-and-privacy.md), [ADR-0004](decisions/ADR-0004-demo-data-and-local-storage.md)).
- No telemetry, analytics, cookies or backend calls.
- `localStorage` is readable by anyone with access to the browser profile, so the browser prototype is a demonstration and must not be used for real student records. The Tauri release is the intended production container.
