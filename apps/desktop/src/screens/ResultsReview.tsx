import React, { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  GraduationCap,
  History,
  Printer,
  ShieldCheck,
  Stamp,
} from 'lucide-react'
import {
  calculateGpa,
  formatGpa,
  gradeFor,
  summariseCourse,
  type EntryStatus,
  type ResultStage,
} from '@srm/core'
import { Badge, Button, Dialog, EmptyState, Hint, PageHeader, Panel, SelectField, StatusBadge, TableWrap, Td, Th, toneForValue, type Tone } from '../shared/ui'
import { courseViews, transcriptFor, type CourseView, type TranscriptData } from '../shared/derive'
import { formatDateTime, stageFor, useStore, workflowFor } from '../shared/store'
import type { AppState, MarkRow, Student } from '../shared/types'

const STAGE_ORDER: ResultStage[] = ['Draft', 'Validation', 'Review', 'Approved', 'Published']
const STAGE_LABEL: Record<ResultStage, string> = {
  Draft: 'Draft',
  Validation: 'Validation',
  Review: 'Review',
  Approved: 'Approval',
  Published: 'Publication',
}

function courseStats(marksheet: MarkRow[]) {
  const rows = marksheet.map((r) => {
    const v = r.ca !== null && r.exam !== null ? r.ca + r.exam : null
    return { credits: 1, ca: r.ca, exam: r.exam, total: v }
  })
  return summariseCourse(rows)
}

function stampTone(stage: ResultStage): Tone {
  return toneForValue(stage)
}

/* ======================================================================== */
/* Screen                                                                   */
/* ======================================================================== */

export function ResultsReview() {
  const { state, params, go, submitCourse, approveCourse, publishCourse, notify } = useStore()
  const views = useMemo(() => courseViews(state), [state])
  const [tab, setTab] = useState<'review' | 'transcripts'>(params.studentId ? 'transcripts' : 'review')
  const [approveTarget, setApproveTarget] = useState<CourseView | null>(null)
  const [publishTarget, setPublishTarget] = useState<CourseView | null>(null)

  const stageCounts = useMemo(() => {
    const c: Record<ResultStage, number> = { Draft: 0, Validation: 0, Review: 0, Approved: 0, Published: 0 }
    for (const v of views) c[v.stage] += 1
    return c
  }, [views])

  const ledger = useMemo(() => {
    const rows: { code: string; title: string; action: string; by: string; at: string }[] = []
    for (const v of views) {
      const order: { key: 'submitted' | 'approved' | 'published'; action: string }[] = [
        { key: 'submitted', action: 'Submitted for review' },
        { key: 'approved', action: 'Approved' },
        { key: 'published', action: 'Published' },
      ]
      for (const o of order) {
        const stamp = v.wf.stamps[o.key]
        if (stamp) rows.push({ code: v.course.code, title: v.course.title, action: o.action, by: stamp.by, at: stamp.at })
      }
    }
    return rows.sort((a, b) => (a.at < b.at ? 1 : -1))
  }, [views])

  // Focus the course passed via navigation (scroll not required; badge shown in hint).
  const focused = params.courseCode ? views.find((v) => v.course.code === params.courseCode) : undefined

  return (
    <div className="space-y-6">
      <PageHeader
        title="Results & Transcripts"
        description="Move marksheets from draft to publication with explicit approval, then preview and print student transcripts."
        actions={
          <Button icon={<FileText className="h-4 w-4" />} onClick={() => setTab('transcripts')}>
            Transcript preview
          </Button>
        }
      />

      <div className="no-print inline-flex rounded-xl border border-line bg-surface p-1" role="tablist" aria-label="Results sections">
        <TabButton active={tab === 'review'} onClick={() => setTab('review')} label="Review & approval" count={views.filter((v) => !v.wf.published).length} />
        <TabButton active={tab === 'transcripts'} onClick={() => setTab('transcripts')} label="Transcripts" count={state.students.length} />
      </div>

      {tab === 'review' ? (
        <div className="space-y-6">
          {focused && (
            <Hint tone={focused.locked ? 'info' : 'warning'}>
              Opened from Mark Entry: <strong>{focused.course.code} — {focused.course.title}</strong>. Current stage: {STAGE_LABEL[focused.stage]}.
            </Hint>
          )}

          <Panel title="How approval works" description="A marksheet can only move forward, and only when the previous step is complete.">
            <ol className="grid grid-cols-1 gap-2 md:grid-cols-5">
              {STAGE_ORDER.map((stage, i) => (
                <li key={stage} className="flex items-center gap-2 rounded-lg border border-line bg-sunken px-3 py-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy text-[11px] font-semibold text-white">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-ink">{STAGE_LABEL[stage]}</p>
                    <p className="text-[11px] text-muted">
                      {stage === 'Draft'
                        ? 'Marks complete & valid'
                        : stage === 'Validation'
                          ? 'Missing / invalid marks'
                          : stage === 'Review'
                            ? 'Submitted for approval'
                            : stage === 'Approved'
                              ? 'Approved, waits publication'
                              : 'Visible in reports & transcripts'}
                    </p>
                  </div>
                  <Badge tone={toneForValue(stage)} dot={false} className="tnum">{stageCounts[stage]}</Badge>
                </li>
              ))}
            </ol>
          </Panel>

          <Panel
            padded={false}
            title="Marksheets"
            description="Green actions move a marksheet forward. Every submission, approval and publication is stamped with the actor and time."
          >
            <TableWrap className="rounded-none border-0">
              <table className="w-full min-w-[1180px] border-collapse">
                <thead>
                  <tr>
                    <Th>Course</Th>
                    <Th>Entered marks</Th>
                    <Th>Entry status</Th>
                    <Th>Lifecycle stage</Th>
                    <Th>Recorded stamps</Th>
                    <Th align="right">Action</Th>
                  </tr>
                </thead>
                <tbody>
                  {views.map((v) => {
                    const { counts, wf, course } = v
                    const stamps = (['submitted', 'approved', 'published'] as const).filter((k) => wf.stamps[k])
                    return (
                      <tr key={course.code} className={focused?.course.code === course.code ? 'bg-primary-soft/20' : 'hover:bg-sunken/50'}>
                        <Td>
                          <p className="font-mono text-[13px] font-semibold">{course.code}</p>
                          <p className="mt-0.5 text-[13px] text-ink-soft">{course.title}</p>
                          <p className="mt-0.5 text-xs text-muted">{course.dept} · Level {course.level} · {course.credits} credits</p>
                        </Td>
                        <Td>
                          <p className="tnum text-[13px] font-medium text-ink">{counts.complete} / {counts.registered} complete</p>
                          <p className="mt-0.5 text-xs text-muted">
                            <span className={counts.missing > 0 ? 'text-warning-dark' : ''}>{counts.missing} missing</span>
                            {' · '}
                            <span className={counts.invalid > 0 ? 'font-medium text-danger-dark' : ''}>{counts.invalid} invalid</span>
                          </p>
                        </Td>
                        <Td>
                          <StatusBadge status={v.status as EntryStatus} />
                        </Td>
                        <Td>
                          <Badge tone={toneForValue(v.stage)}>{STAGE_LABEL[v.stage]}</Badge>
                          {wf.published && <p className="mt-1 text-[11px] text-success-dark">Published</p>}
                        </Td>
                        <Td>
                          {stamps.length === 0 ? (
                            <span className="text-xs text-muted">No stamps yet</span>
                          ) : (
                            <ul className="space-y-1">
                              {stamps.map((k) => (
                                <li key={k} className="text-[11.5px] leading-4 text-ink-soft">
                                  <span className="font-semibold capitalize text-ink">{k === 'submitted' ? 'Submitted' : k === 'approved' ? 'Approved' : 'Published'}</span>{' '}
                                  {wf.stamps[k]?.by} · {formatDateTime(wf.stamps[k]?.at)}
                                </li>
                              ))}
                            </ul>
                          )}
                        </Td>
                        <Td align="right">
                          <div className="flex flex-col items-end gap-1.5">
                            {v.stage === 'Validation' && (
                              <>
                                <Button size="sm" variant="primary" onClick={() => go('mark-entry', { courseCode: course.code })}>
                                  Resolve marks
                                </Button>
                                <button type="button" className="text-xs font-medium text-primary underline-offset-2 hover:underline" onClick={() => go('mark-entry', { courseCode: course.code })}>
                                  Open marksheet
                                </button>
                              </>
                            )}
                            {v.stage === 'Draft' && (
                              <>
                                <Button size="sm" variant="primary" onClick={() => submitCourse(course.code)}>
                                  Submit for review
                                </Button>
                                <button type="button" className="text-xs font-medium text-primary underline-offset-2 hover:underline" onClick={() => go('mark-entry', { courseCode: course.code })}>
                                  Open marksheet
                                </button>
                              </>
                            )}
                            {v.stage === 'Review' && (
                              <>
                                <Button size="sm" variant="primary" icon={<ShieldCheck className="h-3.5 w-3.5" />} onClick={() => setApproveTarget(v)}>
                                  Approve results…
                                </Button>
                                <button type="button" className="text-xs font-medium text-primary underline-offset-2 hover:underline" onClick={() => go('mark-entry', { courseCode: course.code })}>
                                  View marksheet
                                </button>
                              </>
                            )}
                            {v.stage === 'Approved' && (
                              <>
                                <Button size="sm" variant="success" icon={<Stamp className="h-3.5 w-3.5" />} onClick={() => setPublishTarget(v)}>
                                  Publish results…
                                </Button>
                                <span className="text-[11px] text-warning-dark">Not yet published</span>
                              </>
                            )}
                            {v.stage === 'Published' && (
                              <>
                                <Badge tone="success">Live in reports</Badge>
                                <button type="button" className="text-xs font-medium text-primary underline-offset-2 hover:underline" onClick={() => setTab('transcripts')}>
                                  View transcripts
                                </button>
                              </>
                            )}
                          </div>
                        </Td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </TableWrap>
          </Panel>

          <Panel title="Approval ledger" description="Immutable record of every workflow action in this workspace, newest first.">
            {ledger.length === 0 ? (
              <EmptyState icon={<History className="h-5 w-5" />} title="No workflow actions recorded yet">
                Submit a complete marksheet for review to start the ledger.
              </EmptyState>
            ) : (
              <TableWrap>
                <table className="w-full min-w-[760px] border-collapse">
                  <thead>
                    <tr>
                      <Th>Action</Th>
                      <Th>Course</Th>
                      <Th>Actor</Th>
                      <Th>Date & time</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {ledger.map((row, i) => (
                      <tr key={`${row.code}-${row.action}-${i}`} className="hover:bg-sunken/60">
                        <Td>
                          <Badge tone={row.action === 'Published' ? 'success' : row.action === 'Approved' ? 'info' : 'neutral'}>{row.action}</Badge>
                        </Td>
                        <Td>
                          <span className="font-mono text-[13px] font-semibold">{row.code}</span> <span className="text-[13px] text-ink-soft">{row.title}</span>
                        </Td>
                        <Td className="text-[13px]">{row.by}</Td>
                        <Td className="tnum text-[13px] text-ink-soft">{formatDateTime(row.at)}</Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableWrap>
            )}
          </Panel>
        </div>
      ) : (
        <TranscriptsTab initialStudentId={params.studentId} />
      )}

      {/* Approve confirmation */}
      <Dialog
        open={approveTarget !== null}
        title={approveTarget ? `Approve ${approveTarget.course.code} results?` : 'Approve results?'}
        description={approveTarget ? `${approveTarget.course.title} · ${approveTarget.course.dept} Level ${approveTarget.course.level}` : undefined}
        onClose={() => setApproveTarget(null)}
        footer={
          <>
            <Button onClick={() => setApproveTarget(null)}>Cancel</Button>
            <Button
              variant="primary"
              icon={<ShieldCheck className="h-4 w-4" />}
              onClick={() => {
                if (approveTarget) {
                  if (approveCourse(approveTarget.course.code)) setApproveTarget(null)
                }
              }}
            >
              Approve results
            </Button>
          </>
        }
      >
        {approveTarget && <ApprovalSummary view={approveTarget} />}
        <div className="mt-4 space-y-2 text-sm leading-6 text-ink-soft">
          <p className="flex gap-2"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-success" /> Every registered student has a valid CA and exam mark.</p>
          <p className="flex gap-2"><AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-warning" /> Approving <strong>locks the marksheet</strong>. Marks can no longer be edited afterwards.</p>
          <p className="flex gap-2"><Stamp className="mt-1 h-4 w-4 shrink-0 text-primary" /> Your name and the current date and time will be recorded as the approver.</p>
          <p className="flex gap-2"><ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-primary" /> Results stay hidden from reports until you publish them as a separate step.</p>
        </div>
      </Dialog>

      {/* Publish confirmation */}
      <Dialog
        open={publishTarget !== null}
        title={publishTarget ? `Publish ${publishTarget.course.code} results?` : 'Publish results?'}
        description={publishTarget ? `${publishTarget.course.title} · ${publishTarget.course.dept} Level ${publishTarget.course.level}` : undefined}
        onClose={() => setPublishTarget(null)}
        tone="warning"
        footer={
          <>
            <Button onClick={() => setPublishTarget(null)}>Cancel</Button>
            <Button
              variant="success"
              icon={<Stamp className="h-4 w-4" />}
              onClick={() => {
                if (publishTarget) {
                  if (publishCourse(publishTarget.course.code)) setPublishTarget(null)
                }
              }}
            >
              Publish results
            </Button>
          </>
        }
      >
        {publishTarget && <ApprovalSummary view={publishTarget} />}
        <div className="mt-4 space-y-2 text-sm leading-6 text-ink-soft">
          <p className="flex gap-2"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-success" /> This marksheet is approved{publishTarget?.wf.stamps.approved ? ` by ${publishTarget.wf.stamps.approved.by} on ${formatDateTime(publishTarget.wf.stamps.approved.at)}` : ''}.</p>
          <p className="flex gap-2"><AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-warning" /> Published results become available for official reports, statistics and transcripts.</p>
          <p className="flex gap-2"><Stamp className="mt-1 h-4 w-4 shrink-0 text-primary" /> Publication is stamped with your name and the current date and time.</p>
        </div>
      </Dialog>
    </div>
  )
}

function TabButton({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count: number }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
        active ? 'bg-navy text-white' : 'text-ink-soft hover:bg-sunken hover:text-ink'
      }`}
    >
      {label}
      <span className={`tnum inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold ${active ? 'bg-white/15 text-white' : 'bg-line text-ink-soft'}`}>{count}</span>
    </button>
  )
}

function ApprovalSummary({ view }: { view: CourseView }) {
  const rows = view.marksheet.map((r) => ({ credits: 1, total: r.ca !== null && r.exam !== null ? r.ca + r.exam : null }))
  const stats = summariseCourse(rows.map((r) => ({ credits: r.credits, ca: null, exam: null, total: r.total })))
  return (
    <div className="rounded-lg border border-line bg-sunken p-4">
      <p className="font-display text-[17px] font-semibold text-ink">{view.course.code} — {view.course.title}</p>
      <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div><dt className="text-xs text-muted">Registered</dt><dd className="tnum mt-0.5 text-lg font-semibold">{view.counts.registered}</dd></div>
        <div><dt className="text-xs text-muted">Passed</dt><dd className="tnum mt-0.5 text-lg font-semibold text-success-dark">{stats.passed}</dd></div>
        <div><dt className="text-xs text-muted">Failed</dt><dd className="tnum mt-0.5 text-lg font-semibold text-danger-dark">{stats.failed}</dd></div>
        <div><dt className="text-xs text-muted">Pass rate</dt><dd className="tnum mt-0.5 text-lg font-semibold">{stats.passRate === null ? '—' : `${Math.round(stats.passRate * 100)}%`}</dd></div>
      </dl>
      <p className="mt-3 text-xs text-muted">Class average: {stats.averageMark === null ? '—' : stats.averageMark.toFixed(1)} / 100</p>
    </div>
  )
}

/* ======================================================================== */
/* Transcripts                                                              */
/* ======================================================================== */

function TranscriptsTab({ initialStudentId }: { initialStudentId?: string }) {
  const { state, notify } = useStore()

  const initialIndex = useMemo(() => {
    if (!initialStudentId) return 0
    const idx = state.students.findIndex((s) => s.id === initialStudentId)
    return idx >= 0 ? idx : 0
  }, [initialStudentId, state.students])

  const [studentIdx, setStudentIdx] = useState(initialIndex)
  const [bulkDept, setBulkDept] = useState('CSN')
  const [bulkLevel, setBulkLevel] = useState('300')
  const [bulk, setBulk] = useState<{ dept: string; level: string; list: Student[] } | null>(null)

  const student = state.students[studentIdx] ?? state.students[0]
  const transcript = useMemo(() => (student ? transcriptFor(state, student) : null), [state, student])

  const bulkMatches = useMemo(
    () => state.students.filter((s) => s.dept === bulkDept && s.level === bulkLevel),
    [state.students, bulkDept, bulkLevel],
  )

  if (!student || !transcript) {
    return <EmptyState icon={<GraduationCap className="h-5 w-5" />} title="No students in the register">Add a student first to preview transcripts.</EmptyState>
  }

  const startBulk = () => {
    if (bulkMatches.length === 0) {
      notify('warning', 'No students match', `There are no ${bulkDept} Level ${bulkLevel} students in the demo register.`)
      return
    }
    setBulk({ dept: bulkDept, level: bulkLevel, list: bulkMatches })
  }

  const print = () => window.print()

  return (
    <div className="space-y-6">
      <div className="no-print space-y-6">
        <Panel title="Transcript preview" description="Transcripts are built live from the current marksheets. A transcript is only official when every listed result has been approved and published.">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] md:items-end">
            <SelectField
              label="Student"
              value={String(studentIdx)}
              onChange={(v) => {
                setStudentIdx(Number(v))
                setBulk(null)
              }}
              options={state.students.map((s, i) => ({ value: String(i), label: `${s.name} — ${s.id} (${s.dept} L${s.level})` }))}
            />
            <div className="pb-1 text-[13px] text-ink-soft">
              <p><span className="text-muted">Session:</span> <strong>{state.activeSession.semester} {state.activeSession.year}</strong></p>
              <p className="mt-1">
                <span className="text-muted">Status:</span>{' '}
                {transcript.allPublished ? (
                  <span className="font-semibold text-success-dark">All {transcript.lines.length} results published</span>
                ) : (
                  <span className="font-semibold text-warning-dark">Draft — {transcript.publishedCount} of {transcript.lines.length} results published</span>
                )}
              </p>
            </div>
            <Button variant="primary" icon={<Printer className="h-4 w-4" />} onClick={print}>
              Print / Save as PDF
            </Button>
          </div>
          {student.flag && (
            <div className="mt-4">
              <Hint tone="warning">
                <strong>Data-quality flag:</strong> {student.id} is marked “{student.flag === 'duplicate-number' ? 'duplicate student number' : 'possible duplicate'}”. Confirm identity before issuing an official transcript.
              </Hint>
            </div>
          )}
          {transcript.incomplete && (
            <div className="mt-4">
              <Hint tone="warning">
                <strong>{transcript.pendingCourses} course{transcript.pendingCourses === 1 ? '' : 's'} have missing or invalid marks.</strong> They appear as “Pending” and are excluded from the {transcript.allPublished ? '' : 'provisional '}GPA of {formatGpa(transcript.gpa)}.
              </Hint>
            </div>
          )}
          <p className="mt-3 text-xs text-muted">Tip: in the print dialog choose “Save as PDF” as the destination to export a PDF copy.</p>
        </Panel>

        <Panel title="Bulk transcripts" description="Preview and print transcripts for every student in a department and level.">
          <div className="flex flex-col gap-4 md:flex-row md:items-end">
            <SelectField className="md:w-56" label="Department" value={bulkDept} onChange={setBulkDept} options={state.departments.map((d) => ({ value: d.code, label: `${d.code} — ${d.shortName}` }))} />
            <SelectField className="md:w-36" label="Level" value={bulkLevel} onChange={setBulkLevel} options={['200', '300', '400']} />
            <div className="flex flex-wrap items-center gap-2 pb-0.5">
              <Button icon={<GraduationCap className="h-4 w-4" />} onClick={startBulk}>
                Preview {bulkMatches.length} transcript{bulkMatches.length === 1 ? '' : 's'}
              </Button>
              {bulk && (
                <>
                  <Button variant="primary" icon={<Printer className="h-4 w-4" />} onClick={print}>
                    Print all {bulk.list.length}
                  </Button>
                  <Button variant="ghost" onClick={() => setBulk(null)}>
                    Close preview
                  </Button>
                </>
              )}
            </div>
          </div>
          {bulk && (
            <p className="mt-3 text-[13px] text-ink-soft">
              Bulk preview: <strong>{bulk.list.length}</strong> transcript{bulk.list.length === 1 ? '' : 's'} for {bulk.dept} Level {bulk.level}, one per page. Draft transcripts are clearly watermarked as DRAFT COPY.
            </p>
          )}
        </Panel>
      </div>

      {bulk ? (
        <div className="print-area space-y-8">
          {bulk.list.map((s) => {
            const data = transcriptFor(state, s)
            return (
              <div key={s.id} className="print-page">
                <TranscriptDocument student={s} data={data} state={state} />
              </div>
            )
          })}
        </div>
      ) : (
        <div className="print-area">
          <TranscriptDocument student={student} data={transcript} state={state} />
        </div>
      )}
    </div>
  )
}

export function TranscriptDocument({ student, data, state }: { student: Student; data: TranscriptData; state: AppState }) {
  const dept = state.departments.find((d) => d.code === student.dept)
  const generatedAt = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  const official = data.allPublished
  const gpaBasis = calculateGpa(data.lines.map((l) => ({ credits: l.credits, total: l.status === 'complete' ? l.total : null })))

  return (
    <article className="relative mx-auto max-w-[900px] overflow-hidden rounded-xl border border-line bg-white p-7 shadow-[0_1px_2px_rgba(13,28,46,0.06)] md:p-10">
      {!official && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
          <span className="-rotate-[24deg] select-none font-display text-[84px] font-bold tracking-[0.08em] text-warning/10 md:text-[120px]">DRAFT</span>
        </div>
      )}

      <header className="relative border-b-2 border-navy pb-5 text-center">
        <p className="font-display text-[15px] font-bold uppercase tracking-[0.2em] text-navy">University of Buea</p>
        <p className="mt-0.5 font-display text-[22px] font-semibold leading-7 text-ink md:text-[26px]">College of Technology</p>
        <p className="mt-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink-soft">Higher National Diploma (HND) — Student Transcript</p>
        <p className="mt-1 text-[13px] text-muted">{state.activeSession.semester} · Academic Year {state.activeSession.year}</p>

        <div className="mt-4 flex justify-center">
          {official ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-success-line bg-success-soft px-4 py-1.5 text-xs font-bold uppercase tracking-[0.1em] text-success-dark">
              <CheckCircle2 className="h-4 w-4" /> Official transcript — approved &amp; published results
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-warning-line bg-warning-soft px-4 py-1.5 text-xs font-bold uppercase tracking-[0.1em] text-warning-dark">
              <AlertTriangle className="h-4 w-4" /> Draft copy — not yet published
            </span>
          )}
        </div>
      </header>

      <section className="relative mt-6 grid grid-cols-1 gap-x-8 gap-y-2.5 text-[13px] sm:grid-cols-2">
        <div className="flex justify-between gap-4 border-b border-dashed border-line pb-2">
          <span className="text-muted">Student name</span>
          <span className="text-right font-semibold text-ink">{student.name}</span>
        </div>
        <div className="flex justify-between gap-4 border-b border-dashed border-line pb-2">
          <span className="text-muted">Student number</span>
          <span className="font-mono font-semibold text-ink">{student.id}</span>
        </div>
        <div className="flex justify-between gap-4 border-b border-dashed border-line pb-2">
          <span className="text-muted">Department</span>
          <span className="text-right font-medium text-ink">{dept ? `${dept.name} (${dept.code})` : student.dept}</span>
        </div>
        <div className="flex justify-between gap-4 border-b border-dashed border-line pb-2">
          <span className="text-muted">Level &amp; status</span>
          <span className="font-medium text-ink">Level {student.level} · {student.status}</span>
        </div>
      </section>

      <section className="relative mt-6">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className="border-b-2 border-navy text-left">
              <th className="py-2 pr-2 text-[11px] font-semibold uppercase tracking-wide text-muted">Code</th>
              <th className="py-2 pr-2 text-[11px] font-semibold uppercase tracking-wide text-muted">Course title</th>
              <th className="py-2 px-2 text-center text-[11px] font-semibold uppercase tracking-wide text-muted">Credits</th>
              <th className="py-2 px-2 text-center text-[11px] font-semibold uppercase tracking-wide text-muted">CA /30</th>
              <th className="py-2 px-2 text-center text-[11px] font-semibold uppercase tracking-wide text-muted">Exam /70</th>
              <th className="py-2 px-2 text-center text-[11px] font-semibold uppercase tracking-wide text-muted">Total</th>
              <th className="py-2 px-2 text-center text-[11px] font-semibold uppercase tracking-wide text-muted">Grade</th>
              <th className="py-2 pl-2 text-right text-[11px] font-semibold uppercase tracking-wide text-muted">Points</th>
            </tr>
          </thead>
          <tbody>
            {data.lines.map((l) => (
              <tr key={l.code} className="border-b border-line">
                <td className="py-2.5 pr-2 font-mono text-[12px] font-semibold text-ink">{l.code}</td>
                <td className="py-2.5 pr-2 text-ink">{l.title}</td>
                <td className="tnum py-2.5 px-2 text-center">{l.credits}</td>
                <td className="tnum py-2.5 px-2 text-center">{l.status === 'invalid' ? <span className="font-medium text-danger-dark">Invalid</span> : l.ca ?? '—'}</td>
                <td className="tnum py-2.5 px-2 text-center">{l.status === 'invalid' ? <span className="font-medium text-danger-dark">Invalid</span> : l.exam ?? '—'}</td>
                <td className="tnum py-2.5 px-2 text-center font-semibold">{l.status === 'complete' && l.total !== null ? l.total : '—'}</td>
                <td className="py-2.5 px-2 text-center font-mono font-semibold">
                  {l.status === 'complete' && l.grade ? l.grade : <span className="font-sans text-[11px] font-medium text-warning-dark">Pending</span>}
                </td>
                <td className="tnum py-2.5 pl-2 text-right">{l.points === null ? '—' : l.points.toFixed(1)}</td>
              </tr>
            ))}
            {data.lines.length === 0 && (
              <tr>
                <td colSpan={8} className="py-8 text-center text-muted">
                  No registered courses with marks for this student in the {state.activeSession.year} demo session.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {data.lines.length > 0 && (
        <section className="relative mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <SummaryBox label="Credits registered" value={String(data.registeredCredits)} />
          <SummaryBox label="Credits earned" value={String(data.earnedCredits)} />
          <SummaryBox label="Credits used for GPA" value={String(data.gradedCredits)} />
          <SummaryBox label={data.incomplete ? 'Provisional GPA (/4.0)' : 'Semester GPA (/4.0)'} value={formatGpa(gpaBasis.gpa)} accent />
        </section>
      )}

      {data.lines.length > 0 && data.incomplete && (
        <p className="relative mt-3 text-xs leading-5 text-warning-dark">
          Provisional GPA excludes {data.pendingCourses} course{data.pendingCourses === 1 ? '' : 's'} with missing or invalid marks. The GPA is recalculated automatically once all marks are complete and valid.
        </p>
      )}

      {data.lines.length > 0 && !official && (
        <p className="relative mt-3 text-xs leading-5 text-ink-soft">
          {data.publishedCount} of {data.lines.length} course results are published. This transcript becomes official once every listed course result has been approved and published.
        </p>
      )}

      <footer className="relative mt-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {['Prepared by — Academic Administrator', 'Head of Department', 'Registrar / Academic Affairs'].map((role) => (
            <div key={role}>
              <div className="h-9 border-b border-ink/50" />
              <p className="mt-1.5 text-[11px] font-medium text-ink-soft">{role}</p>
              <p className="mt-0.5 text-[11px] text-muted">Signature &amp; date</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-col gap-1 border-t border-line pt-3 text-[11px] text-muted sm:flex-row sm:justify-between">
          <span>
            Generated {generatedAt} · Ref {student.id}/{state.activeSession.year.replace('/', '-')}
          </span>
          <span>{official ? 'Official transcript — approved results only.' : 'Draft copy — not valid for official use.'}</span>
        </div>
      </footer>
    </article>
  )
}

function SummaryBox({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`rounded-lg border p-3 ${accent ? 'border-primary-line bg-primary-soft/40' : 'border-line bg-sunken'}`}>
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className={`tnum mt-1 font-display text-2xl font-semibold ${accent ? 'text-primary-dark' : 'text-ink'}`}>{value}</p>
    </div>
  )
}

// Keep imports that are used only by helper typing referenced for bundlers that tree-shake aggressively.
void gradeFor
void stageFor
void workflowFor
