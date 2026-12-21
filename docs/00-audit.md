# Audit — brief, design inputs and legacy workbooks

This audit records what existed before the build, what the brief asked for, what was found in the supplied material and how each gap was resolved. It is the starting point for the other documents in `docs/`.

## 1. Inputs reviewed

| Input | Location | What it is |
| --- | --- | --- |
| Product brief | [`instructions.md`](../instructions.md) | 615-line design and behaviour brief for an academic results manager for the UB College of Technology HND programme |
| Stitch designs | [`design/stitch/v0`](../design/stitch/v0), [`v1`](../design/stitch/v1), [`v2`](../design/stitch/v2) | Three iterations of visual screen mockups plus a design-system document. **v2 is canonical.** |
| Magic Patterns exports | [`design/magic-patterns/v1`](../design/magic-patterns/v1), [`v2`](../design/magic-patterns/v2) | Interactive React prototypes, including the Mark Entry spreadsheet, import wizard and results workflow. **v2 is the interaction reference.** |
| Live prototypes | [`magic_pattern_links.md`](../magic_pattern_links.md) | Links to the two hosted Magic Patterns prototypes |
| Legacy archive | `legacy/meh/` (private, git-ignored) | 136 `.xlsx` workbooks, legacy `.xls` files, `.docx` course lists, transcripts and archives from the manual Excel process. **Contained real student PII and is not part of this repository.** |
| Repository state | — | `MEH/` folder of working files and no git repository at the root; the prototype app, docs, tests and packaging did not exist |

## 2. What the brief required

| Area | Requirement | Status in v0.1.0 |
| --- | --- | --- |
| Shell | Navy sidebar, 12 named destinations, top bar with product name, active session/semester, notifications, backup status, user, help | Done — `shared/AppShell.tsx` |
| Dashboard | Greeting, session/level/department context selector, live summary cards, six quick actions, 8-step workflow progress | Done — `screens/Dashboard.tsx`; cards derive from store, workflow steps link to their screen |
| Academic Sessions | Session table, reuse structure, never overwrite existing marks, open historical sessions for review/reports | Done — create/plan sessions, active-session switch, live workspace counts for active session, archived history read-only (stored session totals are shown for past years) |
| Students | Search/filter directory, add/edit, bulk import, profile with enrolment and results across semesters, duplicate detection | Done — directory, filters, add/edit dialog, profile panel, Excel import entry point, duplicate flag surfaced |
| Departments | Multiple departments and levels, extensible | Done — AMS, BOW, CSN, EPS, FSD, SWE, TEL, each with levels 200/300/400, add-department dialog |
| Courses | Code, title, credits, category, department, level, semester, instructor, CA/exam maxima | Done — catalogue with filters, add-course dialog, per-course details |
| Mark Entry | Course selection chain, spreadsheet-like editing, keyboard navigation, Excel paste, live totals/grades/validation, autosave status, undo, completion counts, warnings, side panel | Done — `screens/MarkEntry.tsx`; CA/30 + Exam/70, Enter/arrow navigation, TSV paste with applied/ignored summary, undo, locked when submitted or approved |
| Workflow | Draft → Validation → Review → Approval → Publication; explicit confirmations; actor/date stamps; never silently overwrite | Done — stages derived in `@srm/core`; submit, approve and publish each guarded and stamped; approval ledger shown on Results & Transcripts |
| Transcripts | Print/Save as PDF, single and bulk, DRAFT vs official depending on approval/publication | Done — Transcripts tab on Results & Transcripts; `@media print` styles; bulk preview for department + level |
| Reports | Official statistics only from approved results; show what is excluded | Done — Reports & Statistics counts only approved courses and lists excluded courses with their stage |
| Import & Export | Guided Excel import with validation preview, duplicate handling, overwrite confirmation, undo; exports | Done — 4-step wizard on Import & Export; sample file with deliberate mistakes; CSV/backup downloads |
| Communication | Future-ready templates and history, clearly disabled | Done — "Coming soon" banner, disabled send controls, approved-only rule explained, sample delivery history |
| Settings & Backup | Grading info, autosave toggle, backup folder preference, JSON backup/restore, reset demo | Done — with validation and confirmation on restore |
| Help & Support | Onboarding, status meanings, keyboard/Excel tips, FAQ | Done — 4-step guide, status legend, shortcuts, FAQ, glossary |
| Data | Fictional demo data only | Done — all 54 students, 7 departments, 8 courses, marks and contacts invented; legacy archive excluded from the repo |

## 3. Design-artifact audit

- **Stitch v0 → v1 → v2** show a steady refinement from a looser exploration to the corporate/institutional system in v2. The v2 design-system document supplies explicit colour tokens, typography roles, spacing and component guidance, and defines the 12 screens used in the brief. **v2 was adopted as the single visual source of truth** so that tokens do not drift between screens.
- **Magic Patterns v1 → v2** are functional React prototypes rather than mockups. v2 covers Mark Entry, Academic Sessions, Dashboard, Departments, Courses, Excel Import, Communication, Help and Transcript preview. They were used as the **interaction reference** (grid editing behaviour, wizard steps, dialogs, side panels), not copied verbatim.
- **Discrepancy found:** the raw Stitch HTML exports embed some spacing and colours as inline utilities that are slightly inconsistent with the v2 design-system document. The implementation follows the **design-system tokens** (`#002046` navy, `#0051D5` action blue, `#F4F6F9` canvas, `#0D1C2E` ink, semantic green/amber/red pairs, Afacad Flux / Instrument Sans / Spline Sans Mono), documented in [01-design-decisions.md](01-design-decisions.md).
- The exports are static prototypes without a data layer, so all state, validation, persistence and workflow logic had to be designed and built from scratch.

## 4. Legacy-workbook audit (summary)

The private archive was inspected **only to recover structure, formulas and data-quality patterns**; no names, matricules, marks, e-mail addresses or phone numbers were copied into this repository or into the docs.

Findings (details in [04-legacy-excel-migration.md](04-legacy-excel-migration.md)):

- 136 `.xlsx` workbooks, 409 sheets, ~63,500 formula cells and ~2,700 merged ranges.
- Two recurring workbook patterns: **department marksheets** (`{DEPT}_Marksheet` with `S/N, ST_NO, NAME, CSE_NO, CSE_CR, TYPE, CA/30, EXAM/70, MARK, GRADE, GPA`) and **department summaries** (`{DEPT}_Summary` frequency distribution by grade band), alongside many ad-hoc per-course sheets (`Sheet1` containing marks by student).
- Course codes and departments appear with several naming variants (`AMS`, `BOW`, `CSN`, `EPS`, `FSD`, `SWE`, `TEL`, plus `JOC`, `MME`, `ACR` in older files); levels observed are 200, 300 and 400; academic years observed include 2022/2023, 2023/2024, 2024/2025 and 2025/2026.
- Recurring quality issues: **duplicate student numbers**, blank CA or exam cells that Excel formulas implicitly treat as zero, formulas that return `#VALUE!`/`#DIV/0!` for those blanks, stale headers and merged title rows, repeated student rows per course in the same marksheet sheet, and separate CA-only or exam-only sheets.
- The student upload template (`students_upload_FSD_2025.xlsx`) has columns `STUDENT_NUMBER, NAME, DEPARTMENT_CODE, EMAIL, PHONE, LEVEL_NUMBER`; the implementation's student model mirrors these fields and adds status and duplicate flags.
- `Missing.xlsx` / `Missing-1.xlsx` are course-availability lists (`Specialty, Course Title, Course Code, Section`), not result records.
- `List_ HND2023.xlsx` mixes student lists with a date-of-birth column — sensitive data that the prototype deliberately does not model.

## 5. Gap analysis and decisions taken

| Gap / ambiguity | Decision |
| --- | --- |
| No database or backend existed; audience is a single academic administrator on one desktop | Build **local-first** with browser `localStorage` now; keep the domain in a framework-free package so it can move to Tauri + SQLite later ([ADR-0002](decisions/ADR-0002-technology-stack.md)) |
| Brief and legacy formulas disagree on whether blank marks are zero | Blank stays `null`/missing and is flagged; never auto-zero ([ADR-0006](decisions/ADR-0006-marks-validation-and-import.md)) |
| Duplicate student numbers exist in real data | Import wizard flags duplicates; rows sharing a numbered ID inside one uploaded file are all blocked; names are never used as identifiers |
| The brief says "approval" without roles | Single administrator actor; every submit/approve/publish is confirmed and stamped with actor, date and time in an approval ledger ([ADR-0005](decisions/ADR-0005-approval-workflow.md)) |
| Transcripts can exist before results are final | Transcripts are watermarked **DRAFT** unless every included course is published; then **Official** |
| Reports before approval | Reports use approved courses only and list unapproved courses as excluded |
| Communication providers are not integrated | Screen is complete and future-ready but disabled ("Coming soon"), with an approved-only sending rule documented ([ADR-0007](decisions/ADR-0007-communication-future-ready.md)) |
| Legacy data is real PII and cannot be published | Archive stays in the private location and is git-ignored; public repo uses fictional demo data only ([ADR-0001](decisions/ADR-0001-repository-and-privacy.md)) |

## 6. Verification performed

| Check | Command / method | Result |
| --- | --- | --- |
| Domain unit tests | `npm test` (Vitest, `packages/core/src/__tests__/core.test.ts`) | 19/19 pass |
| Type check | `npm run typecheck` | Pass (both workspaces) |
| Production build | `npm run build` | Pass (single chunk warning due to bundled SheetJS `xlsx`; acceptable for the desktop prototype) |
| Visual tour | Headless Chromium (CDP) against the production preview, 12 screens | 12 screenshots, 0 console/runtime errors, all screens reviewed |
| Functional browser QA | Headless Chromium script exercising the built app | 23/23 checks pass, 0 runtime errors |
| Privacy check | `git ls-files` / `.gitignore` review | `legacy/` excluded; no real student data in tracked files |

The functional QA covers: live CA entry with auto total/grade, undo of a cell edit, Enter moves focus to the next row, TSV paste, non-numeric paste rejection, submit blocked on an incomplete sheet, locked published sheet inputs, approve cancel/confirm with actor stamp, publish confirmation, reports including newly published and excluding unapproved courses, department report filter, official transcript after publication (including data-quality flag), draft transcript watermark and bulk preview, import wizard sample with blocked rows and undo, autosave toggle and backup download, reload persistence, reset demo.

### Defects found and fixed during QA

1. **Type errors** in `Courses.tsx` (select option arrays) and `Communication.tsx` (`DELIVERY_HISTORY` literal type) — fixed; typecheck passes.
2. **Academic Sessions showed stale counts** — the session table displayed static numbers while the live workspace had different data. The active session now derives student/course counts from the live store, and the previous session is archived with its live counts on switch.
3. **Paste after Undo did not create an undo step** — after undoing an edit in Mark Entry, a following cell stayed focused and `snapshotTakenRef` remained set, so a paste changed cells without pushing an undo snapshot. Fixed by adding an `undoNonce` counter to the store; Mark Entry resets its snapshot flag whenever an undo occurs.
4. **QA script timing** — the test helper's click returned before React flushed events; tests now await the helper. Not an application defect.

## 7. Known limitations and risks

| Risk / limitation | Impact | Mitigation / next step |
| --- | --- | --- |
| Browser `localStorage` is not encrypted or access-controlled | Prototype must not hold real records | Clearly labelled fictional demo; roadmap moves to Tauri + SQLite with OS access control and encrypted backups |
| Marksheets are keyed by course code only, not by session | Archived sessions cannot yet hold independent marks for the same course code | Session-scoped schema on the roadmap; demo exposes one active session workspace |
| Single actor, no login | Approval stamps identify the configured user only, not an authenticated person | Roles and authentication planned with Tauri release |
| Communication is disabled | No real email/WhatsApp/portal sending | Documented future integration |
| Print "Save as PDF" depends on the browser print dialog | Output styling depends on the browser engine | Print stylesheet tested visually; Tauri release can use native PDF export |
| SheetJS (`xlsx` 0.18.5) inflates the JS bundle | Build warns about chunk > 500 kB | Acceptable for a desktop-first local app; lazy-load Import & Export if it becomes a concern |

## 8. Conclusion

The brief's 12 screens, workflow and safety rules are implemented and verified; design inputs were consolidated to a single source of truth; legacy workbooks were mined for rules and structures without importing any personal data. The repository is ready to publish as a public prototype.
