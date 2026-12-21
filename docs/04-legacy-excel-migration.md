# Legacy Excel workbooks — findings and migration guide

> **No personal data in this document.** The legacy archive (`legacy/meh/`, private and git-ignored) contains real student records. Only aggregate structure, formula patterns and data-quality observations are reproduced here — no student names, matricules, marks, e-mail addresses, phone numbers or dates of birth.

## 1. What the archive contains

| Item | Description |
| --- | --- |
| Semester result workbooks | Files such as `LEVEL200 <DEPT> HN SECOND SEMESTER Final.xlsx`, `LEVEL300 <DEPT> HN FIRST SEMESTER Final.xlsx`, and first-semester equivalents, across years (2022/2023, 2023/2024, 2025/2026 observed) |
| Department marksheets | 136 `.xlsx` workbooks in total, 409 sheets, ~63,500 formula cells and ~2,700 merged ranges |
| Other spreadsheets | Legacy `.xls` files (CA/exam course sheets), ad-hoc per-course CA and exam workbooks (`Sheet1`, plus one sheet per department) |
| Course lists | `List_ HND2023.xlsx` (student list including dates of birth), `.docx` course lists and definitive lists |
| Roster template | `students_upload_FSD_2025.xlsx` — sheet `Students`, columns `STUDENT_NUMBER, NAME, DEPARTMENT_CODE, EMAIL, PHONE, LEVEL_NUMBER` (phone and e-mail mostly empty) |
| Missing-course lists | `Missing.xlsx` / `Missing-1.xlsx` — columns `Specialty, Course Title, Course Code, Section`, listing courses by department/section |
| Transcripts & archives | Transcript folders, `.zip`/`.rar` archives and `.docx` mark sheets — reviewed at a high level only, not parsed |

## 2. Structure of a typical semester workbook

The 20 most common sheet-name pattern appears as **two sheets per department**:

1. **`{DEPT}_Marksheet`** — the calculation sheet. Recurring header row:

   ```text
   S/N | ST_NO | NAME | CSE_NO | CSE_CR | TYPE | CA/30 | EXAM/70 | MARK | GRADE | Column1 | GPA
   ```

2. **`{DEPT}_Summary`** — a frequency distribution of grades per course:

   ```text
   S/N | CSE_CODE | CSE_TITLE | INSTRUCTOR | CV | ST | PASS | FAIL | % PASS | A | B+ | B | C+ | C | D+ | D | ...
   ```

Observed departments and codes across files: **AMS, BOW, CSN, EPS, FSD, SWE, TEL**, plus older/variant codes **JOC, MME, ACR** and general courses such as **GEN**. Levels observed: **200, 300, 400**.

### Row layout in `{DEPT}_Marksheet`

- Rows 1–2: merged institutional title ("UNIVERSITY OF BUEA COLLEGE OF TECHNOLOGY HND PROGRAMME") and semester/year line (e.g. "SECOND SEMESTER 2023/2024").
- A blank or merged spacer row.
- Header row at row 7 or 8 depending on the file.
- Data begins one row below. A student may span several rows, one per course: the `S/N`, `ST_NO` and `NAME` cells are populated on the first row of the block and left blank on the following rows (which carry the next `CSE_NO`/`CSE_CR` and marks). This is the "merged-row" register pattern.
- Bottom of the block: a GPA formula row summing quality points and credits.

### Formula pattern (reconstructed)

```excel
CA/30      → raw CA mark typed in
EXAM/70    → raw exam mark typed in
MARK       = G9 + H9
GRADE      = IF(AND(I9<101, I9>79), "A", IF(I9>69, "B+", ... ))
GPA        = SUM(K9:K19) / SUM(E9:E19)      -- weighted by credit value
```

This confirms the canonical scale used in `@srm/core`: **A ≥ 80, B+ ≥ 70, B ≥ 60, C+ ≥ 55, C ≥ 50, D+ ≥ 45, D ≥ 40, F < 40**, and weighted GPA = Σ(points × credits) ÷ Σ credits with CA/30 + Exam/70.

## 3. Data-quality findings

These findings drove the prototype's safety rules ([ADR-0006](decisions/ADR-0006-marks-validation-and-import.md)).

### 3.1 Duplicate student numbers

- Duplicate matricule-like identifiers appear in several sheets — both inside a single marksheet (a student block repeated under the same number) and across sheets in the same workbook. In a sample of the first 26 workbooks scanned, 6 sheets contained at least one repeated student number.
- In multi-department sheets such as general/digital-literacy courses, repeated values also occur when one student number is shared across merged blocks.
- **Consequence:** the prototype never uses names as identifiers, flags duplicate numbers on the student record, and the import wizard blocks **all** rows with a number that appears twice in the same uploaded file.

### 3.2 Blanks treated as zero, and formula errors

- Many workbooks are partly filled: e.g. in one 200-level second-semester marksheet, only 121 of 238 CA cells and 125 of 238 exam cells were filled. In some sheets exam blanks outnumber filled values (120 filled vs 360 blank in another file).
- `MARK = CA + EXAM` and the grade formula evaluate a blank cell as `0`, producing totals such as `CA only` or `0` and an F grade before marks exist.
- Cached values in some files show `#VALUE!` and `#DIV/0!` (e.g. 45 error cells in one Level 200 second-semester sheet, 52 cached errors across a 26-workbook sample) because text such as `ABS`/`absent` or blank divisor rows entered the arithmetic.
- **Consequence:** a blank mark in the prototype is `null` (missing) and never contributes a zero to totals or GPA; text marks are invalid and block submission/import of that row.

### 3.3 Inconsistent headers, merges and layout

- Header row position varies (row 7 vs row 8), titles span merged cells, and counts of merged ranges are high (~2,700 across the archive).
- Several ad-hoc per-course workbooks put marks on `Sheet1` with varying columns; some contain only CA marks or only exam marks.
- Course codes appear without spaces in workbooks (`CSN222`) while the prototype displays codes with a space (`CSN 301`).
- **Consequence:** the demo's importer owns its own simple, documented template (`ST_NO, NAME, CA, EXAM`) and validates uploaded files row by row instead of relying on fragile positional cell references.

### 3.4 Incomplete/partial registers and stale structure

- Some second-semester templates were copied from first-semester files and retain old titles or header text.
- Student uploads include columns the legacy sheets did not consistently carry (department code, e-mail, phone, level); many contact cells are empty.
- Course list files mix personal data (e.g. dates of birth) with enrolment data.
- **Consequence:** the prototype models status and duplicate flags explicitly, keeps contact fields optional, and does not model dates of birth at all.

## 4. Mapping legacy → prototype

| Legacy workbook element | Prototype entity / field | Notes |
| --- | --- | --- |
| Institution title row | `AppSettings.institution`, transcript header | `University of Buea — College of Technology` |
| Semester/year line | `SessionInfo { year, semester }`, `activeSession` | Sessions 2022/2023–2025/2026 in demo; only the active session workspace is editable |
| `ST_NO` | `Student.id`, `MarkRow.studentNumber` | Normalised top-trim/upper; primary identifier |
| `NAME` | `Student.name`, `MarkRow.name` | Display only |
| `CSE_NO` | `Course.code` | Rendered with a space (`CSN 301`) |
| `CSE_CR` | `Course.credits` | |
| `TYPE` | `Course.category` | Mapped to `Fundamental` / `Professional` / `Transversal` |
| `CA/30` | `MarkRow.ca` (`Course.caMax = 30`) | `null` when blank |
| `EXAM/70` | `MarkRow.exam` (`Course.examMax = 70`) | `null` when blank |
| `MARK` | Derived `total` | Computed, never stored |
| `GRADE` | Derived `grade` | `gradeFor(total)` |
| `GPA` row | Derived `calculateGpa` | Weighted; incomplete courses excluded and flagged |
| `{DEPT}_Summary` distribution | `Reports & Statistics` / `summariseCourse` | Only for approved/published courses |
| `students_upload_*.xlsx` | `Student` fields | `flag` for duplicates; no DOB |
| `Missing*.xlsx` | Not modelled | Course planning list; candidate for future course catalogue import |
| Merged multi-course student blocks | One `MarkRow` per student per course | Each course has its own flat marksheet, removing the merged-cell register |

## 5. Migration rules (for a future real-data import)

If real historical data is ever migrated into a production (Tauri/SQLite) build, apply these rules:

1. **Workbook-by-workbook, course-by-course extraction** using the header row (found by locating `ST_NO`/`MATRIC` + `NAME`), never fixed cell coordinates.
2. **Forward-fill** student number and name down merged student blocks to attach each course row to the right student.
3. **Blank stays blank.** Never coerce empty cells or text (`ABS`, `absent`, `-`) to zero. Text marks go to a `needs-review` queue; they must be explicitly resolved by an administrator.
4. **Duplicate numbers:** group rows by normalised student number; a number appearing twice in one course register blocks import of that group and is reported. Never merge by name.
5. **Session scoping:** create sessions and course offerings first; import marks into `(session, semester, course)` so historical data cannot overwrite current marks.
6. **Freeze history:** imported historical offerings are created as already-approved/published with a migration actor stamp; they are immutable in the UI and serve reports/transcripts.
7. **No personal data in git or logs:** imported files and generated staging data stay outside the repository; audit logs contain student numbers only where operationally required.
8. **Dry-run report:** every import produces a per-file summary (rows read, rows written, blocked with reasons, new students, duplicate groups) for sign-off before commit.

The importer in `apps/desktop/src/screens/ImportExport.tsx` already implements rules 3 and 4 for the prototype's simplified template and can be extended with the header-detection and forward-fill steps for real workbook layouts.

## 6. What was intentionally not copied

- No student names, matricules, contact details, dates of birth or marks from the legacy archive appear in this repository, its demo data, tests or documentation.
- The legacy archive remains in `legacy/meh/` locally, keeps its own nested Git repository pointing at a private remote, and is ignored by this repository's `.gitignore`.
