import { calculateGpa, evaluateMark, type EntryStatus, type Grade, type ResultStage } from '@srm/core'
import { countsFor, stageFor, statusFor, workflowFor, type MarkCounts } from './store'
import type { AppState, Course, MarkRow, Student, WorkflowRecord } from './types'

export type CourseView = {
  course: Course
  marksheet: MarkRow[]
  wf: WorkflowRecord
  counts: MarkCounts
  status: EntryStatus
  stage: ResultStage
  /** True when the marksheet is locked against further mark edits. */
  locked: boolean
}

export function courseViews(state: AppState): CourseView[] {
  return state.courses.map((course) => {
    const marksheet = state.marksheets[course.code] ?? []
    const wf = workflowFor(state, course.code)
    return {
      course,
      marksheet,
      wf,
      counts: countsFor(marksheet),
      status: statusFor(marksheet, wf),
      stage: stageFor(marksheet, wf),
      locked: wf.submitted || wf.approved,
    }
  })
}

export type TranscriptLine = {
  code: string
  title: string
  credits: number
  category: string
  ca: number | null
  exam: number | null
  total: number | null
  grade: Grade | null
  points: number | null
  status: 'complete' | 'missing' | 'invalid'
  error?: string
}

export type TranscriptData = {
  lines: TranscriptLine[]
  gpa: number | null
  registeredCredits: number
  gradedCredits: number
  earnedCredits: number
  incomplete: boolean
  pendingCourses: number
  allPublished: boolean
  publishedCount: number
}

/**
 * Build a student's transcript from live marksheets.
 * Courses counted: those owned by the student's department plus transversal
 * (general) courses — the HND structure observed in the legacy workbooks.
 */
export function transcriptFor(state: AppState, student: Student): TranscriptData {
  const lines: TranscriptLine[] = []
  let publishedCount = 0

  for (const course of state.courses) {
    if (course.dept !== student.dept && course.category !== 'Transversal') continue
    const row = (state.marksheets[course.code] ?? []).find((r) => r.studentNumber === student.id)
    if (!row) continue
    const evaluation = evaluateMark({ ca: row.ca, exam: row.exam })
    lines.push({
      code: course.code,
      title: course.title,
      credits: course.credits,
      category: course.category,
      ca: row.ca,
      exam: row.exam,
      total: evaluation.status === 'complete' ? evaluation.total : null,
      grade: evaluation.status === 'complete' ? evaluation.grade : null,
      points: evaluation.status === 'complete' ? evaluation.points : null,
      status: evaluation.status,
      ...(evaluation.errors[0] ? { error: evaluation.errors[0] } : {}),
    })
    if (workflowFor(state, course.code).published) publishedCount += 1
  }

  const gpa = calculateGpa(lines.map((l) => ({ credits: l.credits, total: l.status === 'complete' ? l.total : null })))
  return {
    lines,
    gpa: gpa.gpa,
    registeredCredits: gpa.registeredCredits,
    gradedCredits: gpa.gradedCredits,
    earnedCredits: gpa.earnedCredits,
    incomplete: gpa.incomplete,
    pendingCourses: lines.filter((l) => l.status !== 'complete').length,
    allPublished: lines.length > 0 && publishedCount === lines.length,
    publishedCount,
  }
}

export function studentNameLine(student: Student): string {
  return `${student.name} (${student.id})`
}
