import { describe, expect, it } from 'vitest'
import { CA_MAX, EXAM_MAX, GRADE_SCALE, gradeFor, isPassMark } from '../grading'
import { evaluateMark, summariseEvaluations } from '../evaluation'
import { calculateGpa, summariseCourse } from '../results'
import { canApprove, canSubmitForReview, deriveEntryStatus, deriveResultStage } from '../workflow'
import { checkMarkRanges, findDuplicateStudentNumbers, normalizeStudentNumber, parseMarkCell } from '../imports'

describe('grading scale (UB COT HND)', () => {
  it('uses the same bounds and grade points as the legacy workbooks', () => {
    expect(CA_MAX).toBe(30)
    expect(EXAM_MAX).toBe(70)
    expect(GRADE_SCALE.map((b) => [b.grade, b.min, b.points])).toEqual([
      ['A', 80, 4],
      ['B+', 70, 3.5],
      ['B', 60, 3],
      ['C+', 55, 2.5],
      ['C', 50, 2],
      ['D+', 45, 1.5],
      ['D', 40, 1],
      ['F', 0, 0],
    ])
  })

  it('maps boundary totals correctly', () => {
    expect(gradeFor(100)?.grade).toBe('A')
    expect(gradeFor(80)?.grade).toBe('A')
    expect(gradeFor(79.5)?.grade).toBe('B+')
    expect(gradeFor(70)?.grade).toBe('B+')
    expect(gradeFor(69)?.grade).toBe('B')
    expect(gradeFor(60)?.grade).toBe('B')
    expect(gradeFor(59)?.grade).toBe('C+')
    expect(gradeFor(55)?.grade).toBe('C+')
    expect(gradeFor(54)?.grade).toBe('C')
    expect(gradeFor(50)?.grade).toBe('C')
    expect(gradeFor(49)?.grade).toBe('D+')
    expect(gradeFor(45)?.grade).toBe('D+')
    expect(gradeFor(44)?.grade).toBe('D')
    expect(gradeFor(40)?.grade).toBe('D')
    expect(gradeFor(39)?.grade).toBe('F')
    expect(gradeFor(0)?.grade).toBe('F')
  })

  it('rejects missing or out-of-bounds totals', () => {
    expect(gradeFor(null)).toBeNull()
    expect(gradeFor(undefined)).toBeNull()
    expect(gradeFor(Number.NaN)).toBeNull()
    expect(gradeFor(-1)).toBeNull()
    expect(gradeFor(101)).toBeNull()
  })

  it('knows which totals are passes', () => {
    expect(isPassMark(40)).toBe(true)
    expect(isPassMark(39)).toBe(false)
    expect(isPassMark(null)).toBe(false)
  })
})

describe('evaluateMark', () => {
  it('treats blank marks as missing, not zero', () => {
    const blank = evaluateMark({ ca: null, exam: null })
    expect(blank.status).toBe('missing')
    expect(blank.total).toBeNull()
    expect(blank.grade).toBeNull()
    expect(blank.label).toBe('No marks yet')

    const noExam = evaluateMark({ ca: 20, exam: null })
    expect(noExam.status).toBe('missing')
    expect(noExam.missing).toEqual(['exam'])
    expect(noExam.total).toBeNull()
    expect(noExam.grade).toBeNull()
  })

  it('treats an explicit zero as a real mark', () => {
    const result = evaluateMark({ ca: 0, exam: 0 })
    expect(result.status).toBe('complete')
    expect(result.total).toBe(0)
    expect(result.grade).toBe('F')
  })

  it('marks out-of-range values invalid with helpful messages', () => {
    const ca = evaluateMark({ ca: 34, exam: 47 })
    expect(ca.status).toBe('invalid')
    expect(ca.label).toBe('CA above 30')
    expect(ca.errors[0]).toBe('CA mark must be between 0 and 30.')
    expect(ca.total).toBe(81)
    expect(ca.grade).toBe('A')

    const exam = evaluateMark({ ca: 20, exam: 72 })
    expect(exam.status).toBe('invalid')
    expect(exam.label).toBe('Exam above 70')

    const negative = evaluateMark({ ca: -1, exam: 50 })
    expect(negative.status).toBe('invalid')
    expect(negative.errors[0]).toBe('CA mark cannot be negative.')
  })

  it('summarises a class', () => {
    const rows = [
      { status: 'complete' as const },
      { status: 'complete' as const },
      { status: 'missing' as const },
      { status: 'invalid' as const },
    ]
    expect(summariseEvaluations(rows)).toMatchObject({
      total: 4,
      complete: 2,
      missing: 1,
      invalid: 1,
      allComplete: false,
      hasProblems: true,
    })
  })
})

describe('GPA calculation', () => {
  it('reproduces the GPA baked into the legacy CSN 211 sheet (1.3276)', () => {
    // Rows from a real workbook layout: credits and totals for one student.
    const summary = calculateGpa([
      { credits: 5, total: 94 }, // A -> 20.0
      { credits: 4, total: 58 }, // C+ -> 10.0
      { credits: 5, total: 23 }, // F -> 0
      { credits: 5, total: 0 }, // F -> 0
      { credits: 4, total: 0 }, // F -> 0
      { credits: 3, total: 46 }, // D+ -> 4.5
      { credits: 2, total: 54 }, // C -> 4.0
      { credits: 1, total: 34 }, // F -> 0
    ])
    expect(summary.gpa).toBeCloseTo(38.5 / 29, 10)
    expect(summary.gpa).toBeCloseTo(1.3275862068965518, 10)
    expect(summary.registeredCredits).toBe(29)
    expect(summary.gradedCredits).toBe(29)
    expect(summary.earnedCredits).toBe(14)
    expect(summary.incomplete).toBe(false)
    expect(summary.failedCourses).toBe(4)
    expect(summary.passedCourses).toBe(4)
  })

  it('excludes missing courses from the GPA and flags incompleteness', () => {
    const summary = calculateGpa([
      { credits: 4, total: 78 },
      { credits: 3, total: null },
      { credits: 2, total: 55 },
    ])
    expect(summary.gpa).toBeCloseTo((3.5 * 4 + 2.5 * 2) / 6, 10)
    expect(summary.gradedCredits).toBe(6)
    expect(summary.registeredCredits).toBe(9)
    expect(summary.incomplete).toBe(true)
  })

  it('returns null GPA when nothing is graded', () => {
    const summary = calculateGpa([{ credits: 5, total: null }])
    expect(summary.gpa).toBeNull()
    expect(summary.incomplete).toBe(true)
  })
})

describe('course statistics', () => {
  it('reports pass rate and grade distribution over complete marks only', () => {
    const stats = summariseCourse([
      { credits: 5, ca: 20, exam: 60, total: 80 },
      { credits: 5, ca: 15, exam: 30, total: 45 },
      { credits: 5, ca: 10, exam: 20, total: 30 },
      { credits: 5, ca: null, exam: null, total: null },
    ])
    expect(stats.registered).toBe(4)
    expect(stats.complete).toBe(3)
    expect(stats.incomplete).toBe(1)
    expect(stats.passed).toBe(2)
    expect(stats.failed).toBe(1)
    expect(stats.passRate).toBeCloseTo(2 / 3, 10)
    expect(stats.averageMark).toBeCloseTo((80 + 45 + 30) / 3, 10)
    expect(stats.gradeDistribution).toEqual({ A: 1, 'D+': 1, F: 1 })
  })
})

describe('workflow rules', () => {
  const base = { registered: 10, complete: 10, missing: 0, invalid: 0 }

  it('derives marksheet entry statuses', () => {
    expect(deriveEntryStatus({ ...base, complete: 0, missing: 10, submitted: false, approved: false })).toBe('Not Started')
    expect(deriveEntryStatus({ ...base, complete: 8, missing: 2, submitted: false, approved: false })).toBe('In Progress')
    expect(deriveEntryStatus({ ...base, submitted: false, approved: false })).toBe('Completed')
    expect(deriveEntryStatus({ ...base, invalid: 1, complete: 9, submitted: false, approved: false })).toBe('Needs Attention')
    expect(deriveEntryStatus({ ...base, submitted: true, approved: false })).toBe('Submitted for Review')
    expect(deriveEntryStatus({ ...base, submitted: true, approved: true })).toBe('Approved')
  })

  it('blocks submission and approval while marks are missing or invalid', () => {
    expect(canSubmitForReview(base)).toBe(true)
    expect(canApprove(base)).toBe(true)
    expect(canSubmitForReview({ ...base, complete: 9, missing: 1 })).toBe(false)
    expect(canSubmitForReview({ ...base, complete: 9, invalid: 1 })).toBe(false)
    expect(canApprove({ ...base, registered: 0, complete: 0 })).toBe(false)
  })

  it('walks the approval stages without skipping validation', () => {
    expect(deriveResultStage({ allMarksComplete: false, hasInvalidMarks: true, submittedForReview: false, approved: false, published: false })).toBe('Validation')
    expect(deriveResultStage({ allMarksComplete: true, hasInvalidMarks: false, submittedForReview: false, approved: false, published: false })).toBe('Draft')
    expect(deriveResultStage({ allMarksComplete: true, hasInvalidMarks: false, submittedForReview: true, approved: false, published: false })).toBe('Review')
    expect(deriveResultStage({ allMarksComplete: true, hasInvalidMarks: false, submittedForReview: true, approved: true, published: false })).toBe('Approved')
    expect(deriveResultStage({ allMarksComplete: true, hasInvalidMarks: false, submittedForReview: true, approved: true, published: true })).toBe('Published')
  })
})

describe('import helpers', () => {
  it('normalises student numbers but never lower/upper-cases silently into storage', () => {
    expect(normalizeStudentNumber(' ch25a085 ')).toBe('CH25A085')
    expect(normalizeStudentNumber('CH 25 A085')).toBe('CH25A085')
  })

  it('finds duplicate student numbers', () => {
    const dups = findDuplicateStudentNumbers([
      { studentNumber: 'CH25A010', name: 'One' },
      { studentNumber: 'ch25a010 ', name: 'Two' },
      { studentNumber: 'CH25A011', name: 'Three' },
    ])
    expect(dups).toHaveLength(1)
    expect(dups[0]?.studentNumber).toBe('CH25A010')
    expect(dups[0]?.rows).toHaveLength(2)
  })

  it('parses pasted cells safely', () => {
    expect(parseMarkCell('')).toEqual({ ok: true, value: null })
    expect(parseMarkCell(' 24 ')).toEqual({ ok: true, value: 24 })
    expect(parseMarkCell('24.5')).toEqual({ ok: true, value: 24.5 })
    expect(parseMarkCell('24,5')).toEqual({ ok: true, value: 24.5 })
    expect(parseMarkCell('abc')).toEqual({ ok: false })
    expect(parseMarkCell('3l')).toEqual({ ok: false })
  })

  it('validates mark ranges', () => {
    expect(checkMarkRanges(30, 70)).toEqual({ caInvalid: false, examInvalid: false, ok: true })
    expect(checkMarkRanges(31, 70)).toMatchObject({ caInvalid: true, ok: false })
    expect(checkMarkRanges(null, 71)).toMatchObject({ examInvalid: true, ok: false })
  })
})
