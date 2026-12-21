export type GradeBand = { grade: string; min: number; max: number; points: number; remark: string }

/** University of Buea style grading scale. Editable in Settings by authorised users. */
export const GRADE_SCALE: GradeBand[] = [
  { grade: 'A', min: 80, max: 100, points: 4.0, remark: 'Excellent' },
  { grade: 'B+', min: 70, max: 79, points: 3.5, remark: 'Very good' },
  { grade: 'B', min: 60, max: 69, points: 3.0, remark: 'Good' },
  { grade: 'C+', min: 55, max: 59, points: 2.5, remark: 'Fairly good' },
  { grade: 'C', min: 50, max: 54, points: 2.0, remark: 'Average' },
  { grade: 'D+', min: 45, max: 49, points: 1.5, remark: 'Pass' },
  { grade: 'D', min: 40, max: 44, points: 1.0, remark: 'Weak pass' },
  { grade: 'F', min: 0, max: 39, points: 0, remark: 'Fail' },
]

export const CA_MAX = 30
export const EXAM_MAX = 70

export function gradeFor(total: number | null): GradeBand | null {
  if (total === null || Number.isNaN(total)) return null
  const t = Math.round(total)
  return GRADE_SCALE.find((b) => t >= b.min && t <= b.max) ?? null
}

export function gpa(rows: { credits: number; total: number | null }[]): number | null {
  let credits = 0
  let points = 0
  for (const r of rows) {
    const g = gradeFor(r.total)
    if (!g) return null
    credits += r.credits
    points += g.points * r.credits
  }
  return credits ? points / credits : null
}
