import { gradeFor } from './grading'

export type ResultLine = {
  code: string
  title: string
  credits: number
  total: number | null
  ca?: number | null
  exam?: number | null
}

export type GpaSummary = {
  /** Weighted GPA on a 4.0 scale, or null when no course has a complete mark. */
  gpa: number | null
  /** Credits that contributed to the GPA (complete rows only). */
  gradedCredits: number
  /** All credits the student is registered for. */
  registeredCredits: number
  /** Credits passed (grade other than F) among complete rows. */
  earnedCredits: number
  /** True when at least one registered course has a missing total. */
  incomplete: boolean
  failedCourses: number
  passedCourses: number
}

type GpaRow = { credits: number; total: number | null }

/**
 * Weighted GPA: Σ(grade points × credits) ÷ Σ credits.
 * Incomplete courses (missing total) are excluded from the calculation and
 * flagged with `incomplete: true`; results must not be treated as final.
 */
export function calculateGpa(rows: GpaRow[]): GpaSummary {
  let qualityPoints = 0
  let gradedCredits = 0
  let registeredCredits = 0
  let earnedCredits = 0
  let incomplete = false
  let failedCourses = 0
  let passedCourses = 0

  for (const row of rows) {
    const credits = Number.isFinite(row.credits) && row.credits > 0 ? row.credits : 0
    registeredCredits += credits
    const band = gradeFor(row.total)
    if (!band) {
      incomplete = true
      continue
    }
    gradedCredits += credits
    qualityPoints += band.points * credits
    if (band.pass) {
      earnedCredits += credits
      passedCourses += 1
    } else {
      failedCourses += 1
    }
  }

  return {
    gpa: gradedCredits > 0 ? qualityPoints / gradedCredits : null,
    gradedCredits,
    registeredCredits,
    earnedCredits,
    incomplete,
    failedCourses,
    passedCourses,
  }
}

/** Round only at presentation time; keep full precision in calculations. */
export function formatGpa(gpa: number | null, decimals = 2): string {
  return gpa === null ? '—' : gpa.toFixed(decimals)
}

/** Summarise course results across a set of students for a course offering. */
export type CourseResultRow = {
  credits: number
  ca: number | null
  exam: number | null
  total: number | null
}

export type CourseStatistics = {
  registered: number
  complete: number
  incomplete: number
  passed: number
  failed: number
  passRate: number | null
  averageMark: number | null
  gradeDistribution: Record<string, number>
}

export function summariseCourse(rows: CourseResultRow[]): CourseStatistics {
  const completeRows = rows.filter((r) => gradeFor(r.total) !== null)
  const gradeDistribution: Record<string, number> = {}
  let passed = 0
  let failed = 0
  let markSum = 0
  for (const row of completeRows) {
    const band = gradeFor(row.total)
    if (!band) continue
    gradeDistribution[band.grade] = (gradeDistribution[band.grade] ?? 0) + 1
    if (band.pass) passed += 1
    else failed += 1
    if (row.total !== null) markSum += row.total
  }
  const complete = completeRows.length
  return {
    registered: rows.length,
    complete,
    incomplete: rows.length - complete,
    passed,
    failed,
    passRate: complete > 0 ? passed / complete : null,
    averageMark: complete > 0 ? markSum / complete : null,
    gradeDistribution,
  }
}
