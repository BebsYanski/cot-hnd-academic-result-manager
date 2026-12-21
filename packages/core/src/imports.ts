/**
 * Helpers for the guided Excel import. They are intentionally pure so they can
 * be shared between the desktop app and any future server-side importer.
 */

/** Student numbers are case-insensitive identifiers; names are never identifiers. */
export function normalizeStudentNumber(value: string): string {
  return value.trim().replace(/\s+/g, '').toUpperCase()
}

/** Normalise a person's name for comparison only (never as a unique key). */
export function normalizeName(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toUpperCase()
}

export type DuplicateGroup<T> = {
  studentNumber: string
  rows: T[]
}

/**
 * Find student numbers that appear more than once in the same import/roster.
 * The legacy workbooks do contain duplicates (e.g. two registers sharing one
 * number), so duplicates must be surfaced, never silently merged.
 */
export function findDuplicateStudentNumbers<T extends { studentNumber: string }>(rows: T[]): DuplicateGroup<T>[] {
  const groups = new Map<string, T[]>()
  for (const row of rows) {
    const key = normalizeStudentNumber(row.studentNumber)
    if (!key) continue
    const existing = groups.get(key)
    if (existing) existing.push(row)
    else groups.set(key, [row])
  }
  return [...groups.entries()]
    .filter(([, group]) => group.length > 1)
    .map(([studentNumber, group]) => ({ studentNumber, rows: group }))
}

export type MarkRangeCheck = {
  caInvalid: boolean
  examInvalid: boolean
  ok: boolean
}

export function checkMarkRanges(
  ca: number | null,
  exam: number | null,
  caMax = 30,
  examMax = 70,
): MarkRangeCheck {
  const caInvalid = ca !== null && (!Number.isFinite(ca) || ca < 0 || ca > caMax)
  const examInvalid = exam !== null && (!Number.isFinite(exam) || exam < 0 || exam > examMax)
  return { caInvalid, examInvalid, ok: !caInvalid && !examInvalid }
}

export type ParsedMark = { ca: number | null; exam: number | null }

/**
 * Parse pasted/mark-cell text from Excel. Blank becomes null (missing), not 0.
 * Returns `{ ok: false }` for text that is not a number.
 */
export function parseMarkCell(raw: string): { ok: true; value: number | null } | { ok: false } {
  const text = raw.trim()
  if (text === '') return { ok: true, value: null }
  const normalized = text.replace(',', '.')
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return { ok: false }
  const value = Number(normalized)
  if (!Number.isFinite(value)) return { ok: false }
  return { ok: true, value }
}
