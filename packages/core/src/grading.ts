/**
 * Grading scale used by University of Buea College of Technology HND results.
 *
 * The bands mirror the Excel formula used across the legacy workbooks
 * (`MEH` marksheets): A 80+, B+ 70+, B 60+, C+ 55+, C 50+, D+ 45+, D 40+, F below 40.
 * Grade points are also the ones baked into the workbooks: quality points per
 * course = grade points × credit value, semester GPA = Σ quality points ÷ Σ credits.
 */
export type Grade = 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D+' | 'D' | 'F'

export type GradeBand = {
  grade: Grade
  min: number
  range: string
  points: number
  remark: string
  pass: boolean
}

export const GRADE_SCALE: readonly GradeBand[] = [
  { grade: 'A', min: 80, range: '80 – 100', points: 4.0, remark: 'Excellent', pass: true },
  { grade: 'B+', min: 70, range: '70 – 79', points: 3.5, remark: 'Very good', pass: true },
  { grade: 'B', min: 60, range: '60 – 69', points: 3.0, remark: 'Good', pass: true },
  { grade: 'C+', min: 55, range: '55 – 59', points: 2.5, remark: 'Fairly good', pass: true },
  { grade: 'C', min: 50, range: '50 – 54', points: 2.0, remark: 'Average', pass: true },
  { grade: 'D+', min: 45, range: '45 – 49', points: 1.5, remark: 'Pass', pass: true },
  { grade: 'D', min: 40, range: '40 – 44', points: 1.0, remark: 'Weak pass', pass: true },
  { grade: 'F', min: 0, range: '0 – 39', points: 0, remark: 'Fail', pass: false },
] as const

export const CA_MAX = 30
export const EXAM_MAX = 70
export const PASS_MARK = 40
export const MAX_TOTAL = CA_MAX + EXAM_MAX

/**
 * Return the grade band for a total mark.
 * Returns `null` when the total is missing, non-finite, below 0 or above 100.
 * Scores of 39.5 fall in F; 79.5 falls in B+ because bands are lower bounds.
 */
export function gradeFor(total: number | null | undefined): GradeBand | null {
  if (total === null || total === undefined || !Number.isFinite(total)) return null
  if (total < 0 || total > MAX_TOTAL) return null
  return GRADE_SCALE.find((band) => total >= band.min) ?? null
}

export function gradePointsFor(total: number | null | undefined): number | null {
  return gradeFor(total)?.points ?? null
}

export function isPassMark(total: number | null | undefined): boolean {
  return gradeFor(total)?.pass ?? false
}

export function bandForGrade(grade: Grade): GradeBand {
  const band = GRADE_SCALE.find((b) => b.grade === grade)
  if (!band) throw new Error(`Unknown grade: ${grade}`)
  return band
}
