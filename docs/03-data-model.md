# Data model

All types are defined in [`apps/desktop/src/shared/types.ts`](../apps/desktop/src/shared/types.ts); rules are implemented in [`packages/core/src`](../packages/core/src).

## 1. Entity overview

```text
Department 1──* Student        (dept code, level 200/300/400)
Department 1──* Course         (dept code, level, semester, credits, category)
SessionInfo                    (academic year + semester, status, summary counts)
Course 1──1 MarkSheet          (keyed by course code in this prototype)
MarkSheet 1──* MarkRow         (one row per registered student in that course)
Course 1──1 WorkflowRecord     (submitted / approved / published + actor stamps)
AppState                       (everything above + activity + settings)
```

### `AppState`

```ts
type AppState = {
  schemaVersion: 1
  sessions: SessionInfo[]
  activeSession: { year: string; semester: SemesterName }
  departments: Department[]
  courses: Course[]
  students: Student[]
  marksheets: Record<string, MarkRow[]>      // course code → rows
  workflow: Record<string, WorkflowRecord>   // course code → flags + stamps
  activity: ActivityEntry[]                  // newest first, capped at 40
  settings: AppSettings
}
```

### `Department`

| Field | Meaning |
| --- | --- |
| `code` | Short identifier (`AMS`, `BOW`, `CSN`, `EPS`, `FSD`, `SWE`, `TEL`) |
| `name`, `shortName` | Full and compact display names |
| `head` | Head of department (fictional in demo data) |
| `levels` | Levels offered (200, 300, 400) |
| `programme` | Award title, e.g. *HND Computer Science and Network* |

### `Course`

| Field | Meaning |
| --- | --- |
| `code` | e.g. `CSN 301` |
| `title`, `credits` | Display title and credit value |
| `category` | `Fundamental`, `Professional` or `Transversal` |
| `dept`, `level`, `semester` | Owning department, level and semester (`First`/`Second`) |
| `instructor` | Fictional lecturer name |
| `caMax`, `examMax` | Maximum marks; canonical 30 and 70, stored per course so a course can override |

### `Student`

| Field | Meaning |
| --- | --- |
| `id` | Student number, the unique identifier (case-insensitive, spaces removed on compare). Names are never identifiers. |
| `name` | Display name |
| `dept`, `level` | Department code and level |
| `email`, `phone` | Optional contact fields (fictional demo values) |
| `status` | `Enrolled` \| `Suspended` \| `Graduated` \| `Withdrawn` |
| `flag` | Optional data-quality marker: `duplicate-number` \| `possible-duplicate` — surfaced, never auto-merged |

### `MarkRow`

```ts
type MarkRow = {
  sn: number
  studentNumber: string
  name: string
  ca: number | null      // blank = null (missing), never 0
  exam: number | null    // blank = null (missing), never 0
}
```

Totals, grades, points and status are **not stored**; they are derived on every render/evaluation.

### `WorkflowRecord`

```ts
type StampKind = 'submitted' | 'approved' | 'published'
type WorkflowStamp = { by: string; at: string }   // actor, ISO timestamp
type WorkflowRecord = {
  submitted: boolean
  approved: boolean
  published: boolean
  stamps: Partial<Record<StampKind, WorkflowStamp>>
}
```

### `SessionInfo`, `ActivityEntry`, `AppSettings`

- `SessionInfo`: `year` (e.g. `2025/2026`), `semester`, `status` (`Archived` \| `Active` \| `Planning`), `students`, `coursesOffered`, `note`. Demo seeds 2022/2023–2024/2025 as archived, 2025/2026 First Semester as active, 2025/2026 Second Semester as planning.
- `ActivityEntry`: `id`, `who`, `what`, `at` (ISO). Newest first, capped at 40.
- `AppSettings`: `autosave` (boolean), `backupFolder` (string preference), `institution`, `currentUser` (default `DEMO_ACTOR = "You (Academic Administrator)"`).

Demo seed: 7 departments, 54 fictional students, 8 courses (CSN 301/303/305/307/309, GEN 301 transversal, EPS 301, SWE 305), 5 sessions, seeded workflow (e.g. `CSN 305` published, `EPS 301` approved, `CSN 303` submitted for review, `CSN 301` in progress with missing/invalid rows, `CSN 309` not started).

## 2. Grading rules (canonical)

| Grade | Total | Points | Remark | Pass |
| --- | --- | --- | --- | --- |
| A | ≥ 80 | 4.0 | Excellent | yes |
| B+ | 70–79.99 | 3.5 | Very good | yes |
| B | 60–69.99 | 3.0 | Good | yes |
| C+ | 55–59.99 | 2.5 | Fairly good | yes |
| C | 50–54.99 | 2.0 | Average | yes |
| D+ | 45–49.99 | 1.5 | Pass | yes |
| D | 40–44.99 | 1.0 | Weak pass | yes |
| F | 0–39.99 | 0.0 | Fail | no |

- Bands are lower bounds; fractional totals grade consistently (79.5 → B+, 39.5 → F).
- `CA_MAX = 30`, `EXAM_MAX = 70`, `PASS_MARK = 40`, `MAX_TOTAL = 100`.
- `gradeFor(total)` returns `null` for `null`, non-finite or out-of-range totals.

## 3. Mark evaluation

`evaluateMark({ ca, exam, caMax = 30, examMax = 70 })` returns:

```ts
type MarkEvaluation = {
  status: 'complete' | 'missing' | 'invalid'
  label: string           // "Complete", "No marks yet", "Missing CA", "Missing exam", "CA above 30"…
  errors: string[]        // plain-English validation messages
  missing: ('ca' | 'exam')[]
  total: number | null
  grade: Grade | null
  points: number | null
}
```

Decision order:

1. **Invalid:** CA or exam is non-numeric, negative, or above its maximum (`ca > caMax`, `exam > examMax`). Status `invalid`, `errors` populated, label describes the first problem.
2. **Missing:** at least one of CA/exam is `null` (and none invalid). Status `missing`, total/grade/points are `null`. A blank is **never** zero and never graded F.
3. **Complete:** both marks present and in range. Total = CA + exam; grade/points from the scale (total of 100 is not possible because maxima are 30 + 70, but `gradeFor` still caps at 100).

Note: a zero enters the evaluation only if the user explicitly types `0`.

`summariseEvaluations` aggregates `{ total, complete, missing, invalid, completeRows, allComplete, hasProblems }`.

## 4. Entry status and result stage

### Entry status (`deriveEntryStatus`)

Priority order:

1. `approved` → **Approved** (validation noise never downgrades an approved sheet)
2. `invalid > 0` → **Needs Attention**
3. `submitted` and (`missing > 0` or `invalid > 0`) → **Needs Attention**
4. `submitted` (complete and valid) → **Submitted for Review**
5. `registered === 0` or `complete === 0` → **Not Started**
6. `missing > 0` → **In Progress**
7. otherwise → **Completed**

### Result stage (`deriveResultStage`)

| Condition (checked top-down) | Stage |
| --- | --- |
| `published` | Published |
| `approved` | Approved |
| `submittedForReview` and all marks complete and no invalid | Review |
| `submittedForReview` but incomplete/invalid | Validation |
| not submitted and (invalid or incomplete) | Validation |
| not submitted, all complete and valid | Draft |

### Transition guards

| Transition | Guard | Effect |
| --- | --- | --- |
| Submit for review | Not already submitted; every registered row complete and valid (`canSubmitForReview`) | `submitted = true`, stamp `submitted {by, at}`; marksheet input locks |
| Approve | Submitted, not approved, still complete and valid (`canApprove`) | `approved = true`, stamp `approved {by, at}`; immutable |
| Publish | Approved, not published | `published = true`, stamp `published {by, at}`; becomes official in reports and transcripts |

Every transition appends an activity entry and shows a success toast with the course label and formatted time. In the demo seed the `approved` and `published` stamps of already-published courses carry a different actor (Head of Department) to demonstrate that the ledger records who did what, even though the interactive prototype has a single current user.

## 5. Marksheet locking

`CourseView.locked = wf.submitted || wf.approved` (derived in `shared/derive.ts`). A locked course disables CA and exam inputs in Mark Entry and explains why. Imports and pastes also refuse locked courses; undo still restores prior marksheets (the activity log records the undo).

## 6. Transcript rules

`transcriptFor(state, student)`:

- **Included courses:** courses whose `dept` equals the student's department **plus** any course with `category === 'Transversal'` (e.g. `GEN 301`) for which the student has a row in the marksheet.
- A line is `complete` only when the marks evaluate as complete; missing/invalid lines show **Pending** with the reason and are excluded from GPA.
- **GPA:** weighted `Σ(points × credits) / Σ credits` over complete lines only. `registeredCredits` includes pending courses; `gradedCredits` only complete ones; `earnedCredits` only passed complete courses. `incomplete = true` when any line is pending, which labels the GPA provisional.
- **Official vs Draft:** the transcript is **Official** only when at least one line exists and *every* included course's workflow is `published`. Otherwise it is rendered as **DRAFT** with a watermark. A published transcript still shows a "data-quality flag" note when an included line is pending/invalid so nothing is hidden.
- **Bulk transcripts:** one print page per student in the selected department and level; each page independently carries DRAFT or Official status according to the same rule.
- **Print:** `@media print` hides the application shell and prints only the transcript page(s).

## 7. Reports rules

`Reports & Statistics` computes statistics only over courses whose workflow is **approved or published**.

- Summary: official course count, approved students/registrations, pass rate, average mark, overall grade distribution.
- Per-course table: registered, complete, passed, failed, pass rate, average, grade distribution.
- Excluded courses: any course not yet approved, listed with its current stage so the user knows what will enter official figures once approved.
- Department filter restricts the courses; CSV export mirrors the filtered report.

`summariseCourse` (core) computes registered, complete, incomplete, passed, failed, pass rate, average mark and grade distribution from complete rows only.

## 8. Import validation rules

`shared/ImportExport.tsx` applies these checks to each data row of the uploaded file (first sheet) against the target course marksheet:

| Check | Outcome |
| --- | --- |
| Student number normalised (trimmed, spaces removed, uppercased) | Must match a row in the target course's marksheet; unknown → **Blocked** |
| Duplicate student number anywhere in the uploaded file | **All rows** carrying that number → **Blocked** (strict, no last-write-wins or auto-merge) |
| CA / exam cell | Blank → `null`; a number is accepted with comma or dot decimal; text (e.g. `absent`) → **Blocked**; numeric outside `0..caMax` / `0..examMax` → **Blocked** |
| Effect on existing marks | Each row's CA and exam replace the existing values (a blank file cell clears the mark to *missing*, shown explicitly as "Clear CA (becomes missing)" with a cleared count in the dialog/summary). Rows whose values already match are **Unchanged**. Only rows in the **Valid new values** state are written, and only after the confirmation dialog. |
| Locked courses | Submitted/approved/published courses are not offered in the course picker, so imports cannot bypass the lock. |

All blocked rows are skipped and listed with a reason; the wizard summary reports rows in file, updates, blocked and unchanged. Applying writes one snapshot to the undo stack, so the entire import is one Undo step.

Other pure helpers in `@srm/core/imports`: `normalizeStudentNumber`, `normalizeName` (comparison only), `findDuplicateStudentNumbers`, `checkMarkRanges`, `parseMarkCell` (comma decimal accepted, blank → `null`, text → not ok).

## 9. Persistence and backup format

- Local storage key `srm:v1` holds `JSON.stringify(AppState)`.
- A backup file is the same JSON, pretty-printed, named `academic-results-backup-YYYYMMDD-HHMM.json`.
- On restore, the file is parsed and checked with `isAppState()` (schemaVersion, arrays, objects, required nested structures) before a confirmation dialog replaces the workspace. Invalid files are rejected with a plain-English error and leave state untouched.
- `resetDemo()` removes the storage key, clears undo history and restores `createInitialState()`.

## 10. Planned SQLite schema (next phase)

For the Tauri + SQLite release, the in-memory shape maps naturally to normalized tables:

```sql
CREATE TABLE departments (
  code TEXT PRIMARY KEY, name TEXT NOT NULL, short_name TEXT, head TEXT, programme TEXT
);
CREATE TABLE department_levels (
  department_code TEXT REFERENCES departments(code), level INTEGER NOT NULL,
  PRIMARY KEY (department_code, level)
);
CREATE TABLE students (
  student_number TEXT PRIMARY KEY, name TEXT NOT NULL,
  department_code TEXT REFERENCES departments(code), level INTEGER NOT NULL,
  email TEXT, phone TEXT, status TEXT NOT NULL, flag TEXT
);
CREATE TABLE courses (
  code TEXT PRIMARY KEY, title TEXT NOT NULL, credits INTEGER NOT NULL,
  category TEXT NOT NULL, department_code TEXT REFERENCES departments(code),
  level INTEGER NOT NULL, semester TEXT NOT NULL, instructor TEXT,
  ca_max INTEGER NOT NULL DEFAULT 30, exam_max INTEGER NOT NULL DEFAULT 70
);
CREATE TABLE sessions (
  id INTEGER PRIMARY KEY, year TEXT NOT NULL, semester TEXT NOT NULL,
  status TEXT NOT NULL, note TEXT
);
-- Session-scoped offering: introduces the isolation the prototype keeps implicit
CREATE TABLE course_offerings (
  id INTEGER PRIMARY KEY, session_id INTEGER REFERENCES sessions(id),
  course_code TEXT REFERENCES courses(code), UNIQUE (session_id, course_code)
);
CREATE TABLE mark_rows (
  offering_id INTEGER REFERENCES course_offerings(id),
  student_number TEXT REFERENCES students(student_number),
  ca REAL, exam REAL,               -- NULL = missing, never 0
  PRIMARY KEY (offering_id, student_number)
);
CREATE TABLE workflow_events (      -- append-only audit ledger
  id INTEGER PRIMARY KEY, offering_id INTEGER REFERENCES course_offerings(id),
  kind TEXT CHECK (kind IN ('submitted','approved','published')),
  actor TEXT NOT NULL, at TEXT NOT NULL
);
CREATE TABLE settings ( key TEXT PRIMARY KEY, value TEXT NOT NULL );
```

Key differences to implement with the move: marksheets become **offering-scoped** (per session), workflow stamps come from an append-only `workflow_events` ledger rather than mutable booleans, and the latest event of each kind derives `submitted/approved/published`.
