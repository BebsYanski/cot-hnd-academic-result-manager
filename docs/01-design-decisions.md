# Design decisions

This document explains how the visual and interaction design was synthesised and how each brief screen is composed. It complements [ADR-0003](decisions/ADR-0003-design-synthesis.md).

## 1. Source-of-truth hierarchy

1. **Visual system — Stitch v2** (`design/stitch/v2/academic_results_manager_design_system.md` and its 12 screen mockups).
2. **Interaction patterns — Magic Patterns v2** (`design/magic-patterns/v2` and the hosted prototypes in `magic_pattern_links.md`).
3. **Brief rules** (`instructions.md`) for content, required fields and workflow ordering.
4. **Domain logic** (`@srm/core`) for every number, status and validation message — the UI never computes grades, GPA or validity itself.

Stitch v0 and v1, and Magic Patterns v1, were kept as history only and are not used as references for new work.

## 2. Visual language

The identity is deliberately restrained and institutional: a deep navy navigation rail anchors the workspace; crisp white cards sit on a soft light-grey canvas; a clear action blue marks primary controls; semantic green, amber and red appear only for statuses and feedback. There are no decorative gradients.

### Colour tokens

Defined once as Tailwind CSS v4 `@theme` variables in [`apps/desktop/src/index.css`](../apps/desktop/src/index.css).

| Role | Token | Value | Usage |
| --- | --- | --- | --- |
| Navigation / brand | `navy` | `#002046` | Sidebar background, headings |
| Action | `primary` | `#0051D5` | Primary buttons, focus rings, active links |
| Action hover | `primary-hover` | `#0043B0` | Hover on primary controls |
| Canvas | `canvas` | `#F4F6F9` | App background |
| Surface | `surface` | `#FFFFFF` | Cards, tables, dialogs |
| Sunken | `sunken` | `#F8FAFC` | Table headers, inset panels |
| Ink | `ink` | `#0D1C2E` | Primary text |
| Secondary text | `ink-soft` | `#44474E` | Supporting text |
| Muted | `muted` | `#74777F` | Placeholders, captions |
| Lines | `line` / `line-strong` | `#E2E8F0` / `#CBD5E1` | Borders, dividers, inputs |
| Success | `success` / `success-soft` | `#15803D` / `#DCFCE7` | Saved, approved, complete, pass |
| Warning | `warning` / `warning-soft` | `#B45309` / `#FEF3C7` | Missing marks, attention, draft |
| Error | `error` / `error-soft` | `#BA1A1A` / `#FFDAD6` | Invalid marks, blocked actions |

### Typography

Loaded in `apps/desktop/index.html` and mapped to Tailwind font tokens:

- **Afacad Flux** (`font-display`) — page titles and large headings.
- **Instrument Sans** (`font-sans`) — body text, labels, buttons, tables.
- **Spline Sans Mono** (`font-mono`) — matricules, course codes and mark figures.

Numeric table cells use `tabular-nums` so marks align vertically.

### Density and layout

- Desktop-first, designed for 1280px and wider; below `lg` the sidebar collapses into a drawer opened from the top bar.
- Content sits in a single scrollable main column with a maximum readable width and consistent 24–32px gutters.
- Cards use 1px `line` borders and subtle radii rather than heavy shadows; dialogs are centred overlays.
- Tables are the primary data surface for records; sticky headers are used in Mark Entry.

## 3. Interaction conventions

Synthesised from Magic Patterns v2 and the brief's "academic assistant" tone:

- **Plain-English labels.** Buttons say what they do ("Import marks from Excel", "Preview 48 transcripts", "Publish results…"). Icon-only controls always carry `aria-label` and `title`.
- **Guided next action.** The Dashboard shows the 8-step workflow with state and links into the right screen; empty states explain what to do next.
- **Explicit confirmation for consequential actions.** Approve, publish, import overwrite, restore backup and reset demo all open a dialog that names the course/record and explains the effect. Cancel is always available.
- **Visible save state.** A top-bar pill shows `Saving…` → `All changes saved · HH:MM:SS`, or `Autosave off`. Saving is debounced (~450 ms); toasts confirm significant outcomes.
- **Reversibility.** Undo in the top bar (and in the Mark Entry toolbar) reverts the last marksheet change, including imports. The stack keeps up to 40 snapshots of all marksheets.
- **Progress and status are computed, never typed.** Status badges (neutral/blue/green/amber/red), completion bars and counts all come from `@srm/core`.
- **Locked states are honest.** When a marksheet is submitted or approved, inputs are disabled and a lock explanation appears instead of allowing edits that would be ignored.
- **Never silently overwrite.** Import previews classify every row and the overwrite checkbox is off by default; a dialog confirms updates. Existing marks are never changed without this step.

## 4. Screen mapping

| # | Brief screen | Stitch v2 mockup | Magic Patterns v2 reference | Implementation |
| --- | --- | --- | --- | --- |
| 1 | Dashboard | `dashboard/` | Dashboard | `screens/Dashboard.tsx` — greeting, context selectors, 6 live metric cards, 6 quick actions, 8-step workflow progress, recent activity |
| 2 | Academic Sessions | `academic_sessions/` | Academic Sessions | `screens/AcademicSessions.tsx` — active session card, session history table (live counts for current), new-session dialog, read-only archive rule |
| 3 | Students | `student_directory/` | — | `screens/Students.tsx` — searchable/filterable directory, add/edit dialog, student profile with results and flags, import shortcut |
| 4 | Departments & Programmes | `departments_programmes/` | Departments | `screens/Departments.tsx` — department cards with levels, head, programme, live counts; add department |
| 5 | Courses | `course_management/` | Courses | `screens/Courses.tsx` — filterable course table, add course dialog, CA/exam maxima, credit and category |
| 6 | Mark Entry | `mark_entry_workspace/` | Mark Entry | `screens/MarkEntry.tsx` — context filters, spreadsheet grid, live totals/grades, validation, paste, undo, submit for review, side panel |
| 7 | Results & Transcripts | `results_review_approval/`, `transcript_preview/` | — | `screens/ResultsReview.tsx` — tabs: Review & approval (stages, ledger, approve/publish dialogs) and Transcripts (single, bulk, print, DRAFT/Official) |
| 8 | Reports & Statistics | `reports_statistics/` | — | `screens/Reports.tsx` — official summary cards, grade distribution, course performance table, excluded-unapproved list, department filter, CSV export |
| 9 | Import & Export | `excel_import_export/` | Excel Import | `screens/ImportExport.tsx` — tabs: Import marks wizard (upload/sample → map → validate → confirm → done), Export & backup |
| 10 | Communication | `communication/` | Communication | `screens/Communication.tsx` — Coming soon banner, disabled composer with approved-recipient rule, templates, sample delivery history |
| 11 | Settings & Backup | `settings_backup/` | — | `screens/SettingsBackup.tsx` — grading scale (locked), autosave toggle, backup folder preference, JSON backup/restore, reset demo |
| 12 | Help & Support | — (guided help content) | Help & Onboarding | `screens/Help.tsx` — 4-step onboarding, status meanings, Excel/keyboard tips, FAQ, glossary |

Shared primitives live in `apps/desktop/src/shared/ui.tsx` (`Button`, `Badge`, `StatusBadge`, `Panel`, `Dialog`, `SelectField`, `TextField`, `SearchInput`, `Hint`, `Progress`, `EmptyState`, table wrappers). The shell and sidebar are in `shared/AppShell.tsx`.

## 5. Mark Entry design (the key interface)

- **Context first:** session, semester, level, department and course selectors sit above the grid; changing any of them re-scopes the course list.
- **Excel familiarity without Excel rawness:** a compact editable grid with sticky header, visible row numbers, hairline grid borders and fixed column order `S/N · Student No. · Student name · CA /30 · Exam /70 · Total · Grade · Points · Status`.
- **Live evaluation:** typing CA or exam immediately shows total, grade, grade points and status (`Complete`, `Missing CA`, `Missing exam`, `Invalid`). Blank inputs stay empty — never converted to 0.
- **Keyboard model:** `Enter` commits and moves down one row in the same column; `↑`/`↓` move between rows; `Tab` moves across fields. Inputs select their contents on focus for fast overwrite.
- **Paste from Excel:** pasting a TSV/CSV block starting at the focused CA or exam cell fills right and down across the grid. A toast summarises "N marks applied, M cells ignored" and lists reasons; non-numeric cells are skipped, never guessed as zero.
- **Undo grouping:** a cell-editing session takes one snapshot before the first change of that focus session; a paste takes a single snapshot for the whole block. Undo restores the whole marksheet set, so a multi-cell paste or import is one step.
- **Side panel:** course details (code, title, credits, level, department, category, instructor, maxima), completion bar ("N of M students have complete marks"), keyboard tips and an "Import marks from Excel" shortcut.
- **Submission guard:** "Submit for review" is blocked with a plain explanation until every registered student has a complete, valid CA and exam. Once submitted or approved, the grid is locked and a message explains why.

## 6. Workflow and transcript presentation

- Status vocabulary matches the brief exactly: `Not Started`, `In Progress`, `Completed`, `Needs Attention`, `Submitted for Review`, `Approved`; stage vocabulary: `Draft`, `Validation`, `Review`, `Approved`, `Published`.
- Results & Transcripts uses a two-tab layout. Review tab: stage stepper, per-course rows with counts and stamps, ledger of Submitted/Approved/Published entries (actor + date/time), and clear primary action for the next legal step.
- Approve and Publish dialogs state what locks and what the user is confirming; after confirmation the row updates and the actor/date is recorded.
- Transcripts tab: student selector, print/Save as PDF button, a paper-like preview with institution header, student details, course table (code, title, credits, CA, exam, total, grade, points), GPA and credit summary, and a watermark/badge. If all included courses are published the transcript is **Official**; otherwise it is watermarked **DRAFT**. Incomplete or invalid lines are shown as Pending with reasons and excluded from the GPA. Bulk preview renders one page per matching student for a chosen department and level.

## 7. Reports presentation

- Only approved (or published) courses feed official figures; the page states the scope and lists unapproved courses under "Excluded from official statistics" with their current stage so nothing looks missing without explanation.
- Summary cards: official courses count, students with approved results, overall pass rate, average mark, grade distribution by band, and department filter.
- CSV export respects the current filter.

## 8. Import wizard design

Four visible steps with a progress indicator:

1. **Choose file** — drag/drop or picker for `.xlsx`, `.xls`, `.csv`; "Try a sample file" loads a generated file with deliberate mistakes. A target course must be selected.
2. **Map columns** — auto-detected student number, CA and exam columns, with selectors to correct them.
3. **Validate** — every row listed with outcome: Will update, Unchanged, or Blocked (with a plain reason such as *unknown student number*, *duplicate student number in this file*, *CA mark must be between 0 and 30*, *not a number*). Summary counts appear above the table.
4. **Confirm and import** — the primary button opens an explicit confirmation dialog ("Import N rows into COURSE?" → "Overwrite marks and import"); dismissing the wizard at this point writes nothing. The done screen summarises rows in file / updated / skipped / unchanged and reminds the user that the import can be undone from the top bar.

Duplicate student numbers **within one uploaded file** block all rows carrying that number — nothing is auto-merged or last-write-wins.

## 9. Accessibility and formatting notes

- Focus-visible rings use the action blue; controls are real `<button>`, `<input>`, `<select>` elements with labels.
- Status is never conveyed by colour alone: badges include text and an icon/dot, validation cells include a text error message.
- The sidebar is a `<nav>` with `aria-current` on the active item; dialogs use `role="dialog"` and `aria-modal`.
- Print styles hide the shell and show only the transcript pages (`@media print` in `index.css`).
- Last-edit/saved times use `en-GB` formatting for consistency with Cameroon academic records.

## 10. Intentional deviations from the mockups

| Mockup / brief | Implementation choice | Reason |
| --- | --- | --- |
| Mockups show some static numbers and sample charts | All counts, charts and lists are derived from the live demo store | Brief requires dynamic values, not invented permanent statistics |
| Brief mentions notification indicator in the top bar | A help icon, autosave/save-status pill and user chip are present; a full inbox was not built | No notification source exists in a local single-user prototype; activity feed covers recent changes |
| Communication composer looks sendable in mockups | Inputs and Send are disabled with an explicit "Coming soon" explanation | No provider integration; avoids implying messages were sent ([ADR-0007](decisions/ADR-0007-communication-future-ready.md)) |
| Brief says "Generate Transcripts" as a quick action | Links to Results & Transcripts → Transcripts tab | Keeps a single surface for transcript generation instead of duplicating it |
