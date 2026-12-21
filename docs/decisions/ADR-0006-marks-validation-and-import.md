# ADR-0006 — Marks validation and import rules

- **Status:** Accepted
- **Date:** 2026-12-21

## Context

Legacy Excel sheets silently treat blank CA/exam cells as zero, producing F grades and `#VALUE!`/`#DIV/0!` errors (see `docs/04-legacy-excel-migration.md`). The same sheets contain duplicate student numbers, merged student rows and ad-hoc layouts. The brief demands: automatic calculation and validation, clear missing marks, highlighting out-of-range marks, warnings for duplicates, confirmation before bulk changes, undo, and **never silently replacing existing marks**.

## Decision

1. **Blank ≠ zero.** Blank marks are stored as `null` and evaluate as `missing`; they never contribute to totals or GPA. A player enters `0` explicitly if that is the real mark.
2. **Invalid marks** (non-numeric, negative, above the course's CA or exam maximum) evaluate as `invalid` with a plain-English reason and block submission and import for that row.
3. **Live evaluation in `@srm/core`.** Grade scale, grade points, totals, GPA, statuses and validation are pure functions; the UI renders their results only.
4. **Excel-like entry in Mark Entry.** TSV/CSV paste fills a block from the focused cell, skipping non-numeric or out-of-range rows and reporting counts; keyboard navigation uses Enter/arrow keys; each editing session or paste is one undoable snapshot.
5. **Guided import wizard.** Read file (first sheet) → map columns → preview every row as Will update / Unchanged / Blocked with reasons → confirm in a dialog ("Overwrite marks and import") → done. A blank CA/exam cell in the file clears that mark to missing and is shown explicitly.
6. **Duplicate numbers inside one uploaded file block all rows with that number**; unknown student numbers are blocked; locked (submitted/approved/published) courses are not offered as import targets.
7. **Undo covers imports** as a single step; activity log records what changed.
8. Import is validated against the target course's current register and maxima, not by trusting file structure.

## Consequences

- Totals and GPAs never invent zeros; incomplete records are visibly incomplete.
- Imports can be slower to approve because blocked rows must be fixed, but nothing is silently lost or overwritten.
- The prototype's template (`ST_NO, NAME, CA, EXAM`) is simpler than legacy workbook layouts; adopting real workbooks later requires the header detection and merged-row forward-fill described in `docs/04-legacy-excel-migration.md`, reusing the same validation rules.
