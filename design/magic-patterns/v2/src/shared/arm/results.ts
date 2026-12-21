import { COURSES, MARKSHEET } from './data'
import { gpa, gradeFor } from './grading'

export const TERM_COURSES = COURSES.filter((c) => c.dept === 'CSN' && c.type !== 'Elective')

export type ResultLine = { code: string; title: string; credits: number; ca: number | null; exam: number | null; total: number | null; grade: string | null; points: number | null }

/** Deterministic fictional results for a CSN Level 300 student. */
export function resultsFor(sn: number): ResultLine[] {
  const base = MARKSHEET.find((r) => r.sn === sn) ?? MARKSHEET[0]
  return TERM_COURSES.map((c, i) => {
    const ca = i === 0 ? base.ca : Math.min(30, 12 + ((sn * (i + 3) * 7) % 18))
    const exam = i === 0 ? base.exam : Math.min(70, 26 + ((sn * (i + 5) * 13) % 42))
    const total = ca !== null && exam !== null && ca <= 30 ? ca + exam : null
    const g = gradeFor(total)
    return { code: c.code, title: c.title, credits: c.credits, ca, exam, total, grade: g?.grade ?? null, points: g?.points ?? null }
  })
}

export function summaryFor(sn: number) {
  const lines = resultsFor(sn)
  const g = gpa(lines.map((l) => ({ credits: l.credits, total: l.total })))
  const credits = lines.reduce((s, l) => s + l.credits, 0)
  const earned = lines.reduce((s, l) => s + (l.grade && l.grade !== 'F' ? l.credits : 0), 0)
  const incomplete = lines.some((l) => l.total === null)
  const failed = lines.filter((l) => l.grade === 'F').length
  return { lines, gpa: g, credits, earned, incomplete, failed }
}
