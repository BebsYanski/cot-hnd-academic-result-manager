export type EntryStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Completed'
  | 'Needs Attention'
  | 'Submitted for Review'
  | 'Approved'

export type ResultStage = 'Draft' | 'Validation' | 'Review' | 'Approved' | 'Published'

export type EntryCounts = {
  registered: number
  complete: number
  missing: number
  invalid: number
  submitted: boolean
  approved: boolean
}

/**
 * Derive the plain-English marksheet status shown in the UI.
 * Invariants:
 * - Approved marksheets are never downgraded by stray validation noise.
 * - Any out-of-range mark forces "Needs Attention" even if others are complete.
 * - A fully complete marksheet is "Completed"; a submitted one "Submitted for Review".
 */
export function deriveEntryStatus(counts: EntryCounts): EntryStatus {
  if (counts.approved) return 'Approved'
  if (counts.invalid > 0) return 'Needs Attention'
  if (counts.submitted) {
    return counts.missing > 0 || counts.invalid > 0 ? 'Needs Attention' : 'Submitted for Review'
  }
  if (counts.registered === 0) return 'Not Started'
  if (counts.complete === 0) return 'Not Started'
  if (counts.missing > 0) return 'In Progress'
  return 'Completed'
}

export function canSubmitForReview(counts: Pick<EntryCounts, 'registered' | 'complete' | 'missing' | 'invalid'>): boolean {
  return counts.registered > 0 && counts.missing === 0 && counts.invalid === 0 && counts.complete === counts.registered
}

export function canApprove(counts: Pick<EntryCounts, 'registered' | 'complete' | 'missing' | 'invalid'>): boolean {
  return canSubmitForReview(counts)
}

/**
 * Approval stages from the brief:
 * Draft → Validation → Review → Approval → Publication.
 * `stage` is derived from domain facts rather than stored as a free-text field.
 */
export function deriveResultStage(input: {
  allMarksComplete: boolean
  hasInvalidMarks: boolean
  submittedForReview: boolean
  approved: boolean
  published: boolean
}): ResultStage {
  if (input.published) return 'Published'
  if (input.approved) return 'Approved'
  if (input.submittedForReview) {
    return input.allMarksComplete && !input.hasInvalidMarks ? 'Review' : 'Validation'
  }
  if (input.hasInvalidMarks || !input.allMarksComplete) return 'Validation'
  return 'Draft'
}
