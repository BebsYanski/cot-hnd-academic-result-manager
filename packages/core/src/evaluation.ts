import { CA_MAX, EXAM_MAX, type Grade, gradeFor } from './grading'

export type MarkField = 'ca' | 'exam'
export type MarkStatus = 'complete' | 'missing' | 'invalid'

export type MarkInput = {
  ca: number | null
  exam: number | null
  caMax?: number
  examMax?: number
}

export type MarkEvaluation = {
  status: MarkStatus
  /** Plain-English label suitable for a status cell or badge. */
  label: string
  errors: string[]
  missing: MarkField[]
  total: number | null
  grade: Grade | null
  points: number | null
}

/**
 * Evaluate one CA + exam pair before it can enter results.
 *
 * Key rule (differs from the legacy Excel sheets): a blank mark is never
 * silently turned into zero and graded F. Blank stays `missing` until an
 * authorised user explicitly enters 0. Out-of-range values are `invalid`.
 */
export function evaluateMark(input: MarkInput): MarkEvaluation {
  const caMax = input.caMax ?? CA_MAX
  const examMax = input.examMax ?? EXAM_MAX
  const { ca, exam } = input
  const errors: string[] = []
  const missing: MarkField[] = []

  if (ca === null) missing.push('ca')
  else if (!Number.isFinite(ca)) errors.push('CA mark is not a number.')
  else if (ca < 0) errors.push('CA mark cannot be negative.')
  else if (ca > caMax) errors.push(`CA mark must be between 0 and ${caMax}.`)

  if (exam === null) missing.push('exam')
  else if (!Number.isFinite(exam)) errors.push('Exam mark is not a number.')
  else if (exam < 0) errors.push('Exam mark cannot be negative.')
  else if (exam > examMax) errors.push(`Exam mark must be between 0 and ${examMax}.`)

  const bothPresent = ca !== null && exam !== null && Number.isFinite(ca) && Number.isFinite(exam)
  const total = bothPresent ? ca + exam : null
  const band = total !== null ? gradeFor(total) : null

  if (errors.length > 0) {
    const first = errors[0] ?? 'Mark is invalid.'
    return {
      status: 'invalid',
      label: shortLabel(first, ca, exam, caMax, examMax),
      errors,
      missing,
      total,
      grade: band?.grade ?? null,
      points: band?.points ?? null,
    }
  }

  if (missing.length > 0) {
    const label =
      missing.length === 2 ? 'No marks yet' : missing[0] === 'ca' ? 'Missing CA' : 'Missing exam'
    return { status: 'missing', label, errors, missing, total: null, grade: null, points: null }
  }

  return {
    status: 'complete',
    label: 'Complete',
    errors,
    missing,
    total,
    grade: band?.grade ?? null,
    points: band?.points ?? null,
  }
}

function shortLabel(error: string, ca: number | null, exam: number | null, caMax: number, examMax: number): string {
  if (error.startsWith('CA mark must') && ca !== null) return `CA above ${caMax}`
  if (error.startsWith('Exam mark must') && exam !== null) return `Exam above ${examMax}`
  if (error.startsWith('CA mark cannot be negative')) return 'CA below 0'
  if (error.startsWith('Exam mark cannot be negative')) return 'Exam below 0'
  return 'Invalid mark'
}

export type RowEvaluationSummary = {
  total: number
  complete: number
  missing: number
  invalid: number
  /** Number of enrolled rows whose marks are complete. */
  completeRows: number
  allComplete: boolean
  hasProblems: boolean
}

export function summariseEvaluations(evaluations: { status: MarkStatus }[]): RowEvaluationSummary {
  let complete = 0
  let missing = 0
  let invalid = 0
  for (const e of evaluations) {
    if (e.status === 'complete') complete += 1
    else if (e.status === 'missing') missing += 1
    else invalid += 1
  }
  return {
    total: evaluations.length,
    complete,
    missing,
    invalid,
    completeRows: complete,
    allComplete: evaluations.length > 0 && complete === evaluations.length,
    hasProblems: missing + invalid > 0,
  }
}
