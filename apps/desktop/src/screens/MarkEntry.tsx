import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, CheckCircle2, ClipboardPaste, Info, Lock, RotateCcw, ShieldCheck, Undo2, Users } from 'lucide-react'
import { canSubmitForReview, evaluateMark, parseMarkCell } from '@srm/core'
import { Badge, Button, EmptyState, Hint, PageHeader, Panel, Progress, SearchInput, SelectField, StatusBadge, TableWrap, Td, Th } from '../shared/ui'
import { courseViews, type CourseView } from '../shared/derive'
import { formatDateTime, useStore } from '../shared/store'
import type { MarkRow } from '../shared/types'

type Field = 'ca' | 'exam'

function rowTone(status: 'complete' | 'missing' | 'invalid') {
  return status === 'complete' ? 'success' : status === 'missing' ? 'warning' : 'danger'
}

export function MarkEntry() {
  const { state, params, go, setMarks, beginMarksEdit, editMarks, logActivity, undo, canUndo, undoNonce, notify, submitCourse } = useStore()
  const views = useMemo(() => courseViews(state), [state])

  const fallbackCode = useMemo(() => {
    return views.find((v) => v.status === 'Needs Attention' && !v.locked)?.course.code ?? views[0]?.course.code ?? ''
  }, [views])

  const [selected, setSelected] = useState<string>(() => {
    if (params.courseCode && state.courses.some((c) => c.code === params.courseCode)) return params.courseCode
    return fallbackCode
  })
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (params.courseCode && state.courses.some((c) => c.code === params.courseCode) && params.courseCode !== selected) {
      setSelected(params.courseCode)
    }
    // Only react to an explicit navigation request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.courseCode])

  const view: CourseView | undefined = views.find((v) => v.course.code === selected) ?? views[0]
  const course = view?.course
  const marksheet = view?.marksheet ?? []

  const inputRefs = useRef(new Map<string, HTMLInputElement>())
  const snapshotTakenRef = useRef(false)
  const activityTimer = useRef<number | null>(null)
  const [pastedHint, setPastedHint] = useState<string | null>(null)

  // Clear pending debounced activity when switching course or leaving the screen.
  useEffect(() => {
    snapshotTakenRef.current = false
    return () => {
      if (activityTimer.current) {
        window.clearTimeout(activityTimer.current)
        activityTimer.current = null
      }
    }
  }, [selected])

  // After an undo, the next change must take a fresh snapshot even if the cell never lost focus
  // (for example when Undo was triggered from the top bar or with a keyboard shortcut).
  useEffect(() => {
    snapshotTakenRef.current = false
  }, [undoNonce])

  const scheduleActivity = useCallback(() => {
    if (!course) return
    if (activityTimer.current) window.clearTimeout(activityTimer.current)
    const label = `saved marks for ${course.code} ${course.title}`
    activityTimer.current = window.setTimeout(() => {
      logActivity(label)
      activityTimer.current = null
    }, 900)
  }, [course, logActivity])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return marksheet
      .map((row, index) => ({ row, index, ev: evaluateMark({ ca: row.ca, exam: row.exam }) }))
      .filter(({ row }) => !q || row.name.toLowerCase().includes(q) || row.studentNumber.toLowerCase().includes(q))
  }, [marksheet, query])

  const classStats = useMemo(() => {
    let sum = 0
    let passed = 0
    let complete = 0
    for (const row of marksheet) {
      const ev = evaluateMark({ ca: row.ca, exam: row.exam })
      if (ev.status === 'complete' && ev.total !== null) {
        complete += 1
        sum += ev.total
        if ((ev.grade && ev.grade !== 'F') || ev.points === 0) {
          if (ev.grade !== 'F') passed += 1
        }
      }
    }
    return { average: complete > 0 ? sum / complete : null, passRate: complete > 0 ? passed / complete : null, complete }
  }, [marksheet])

  if (!view || !course) {
    return (
      <div className="space-y-6">
        <PageHeader title="Mark Entry" description="Enter CA and exam marks like a spreadsheet." />
        <EmptyState icon={<Users className="h-5 w-5" />} title="No courses in the catalogue yet">
          Add a course from the Courses page to start a marksheet.
        </EmptyState>
      </div>
    )
  }

  const locked = view.locked
  const reason = view.wf.approved
    ? {
        tone: 'success' as const,
        title: 'Approved and locked',
        body: `Approved by ${view.wf.stamps.approved?.by ?? 'an approver'} on ${formatDateTime(view.wf.stamps.approved?.at)}${
          view.wf.published ? ` · Published ${formatDateTime(view.wf.stamps.published?.at)}` : ' · Not yet published'
        }. Approved marks can no longer be edited.`,
      }
    : view.wf.submitted
      ? {
          tone: 'info' as const,
          title: 'Submitted for review',
          body: `Submitted by ${view.wf.stamps.submitted?.by ?? 'you'} on ${formatDateTime(view.wf.stamps.submitted?.at)}. The marksheet is locked while it awaits approval. Continue in Results & Transcripts.`,
        }
      : null

  const focusCell = (index: number, field: Field) => {
    const el = inputRefs.current.get(`${index}-${field}`)
    if (el) {
      el.focus()
      el.select()
    }
  }

  const registerRef = (index: number, field: Field) => (el: HTMLInputElement | null) => {
    const key = `${index}-${field}`
    if (el) inputRefs.current.set(key, el)
    else inputRefs.current.delete(key)
  }

  const ensureSnapshot = (label: string) => {
    if (!snapshotTakenRef.current) {
      beginMarksEdit(course.code, label)
      snapshotTakenRef.current = true
    }
  }

  const updateRow = (index: number, field: Field, raw: string) => {
    if (locked) return
    const row = marksheet[index]
    if (!row) return
    let value: number | null
    if (raw.trim() === '') value = null
    else {
      const n = Number(raw)
      if (!Number.isFinite(n)) return
      value = n
    }
    const next = marksheet.map((r, i) => (i === index ? { ...r, [field]: value } : r))
    ensureSnapshot(`edit marks for ${course.code}`)
    editMarks(course.code, next)
    scheduleActivity()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number, field: Field) => {
    if (e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault()
      focusCell(Math.min(index + 1, marksheet.length - 1), field)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      focusCell(Math.max(index - 1, 0), field)
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>, index: number, field: Field) => {
    const text = e.clipboardData.getData('text/plain')
    if (!text) return
    e.preventDefault()
    if (locked) return

    const lines = text.replace(/\r/g, '').split('\n')
    if (lines.length > 0 && lines[lines.length - 1] === '') lines.pop()
    const matrix = lines.map((line) => line.split('\t'))
    const fields: Field[] = field === 'ca' ? ['ca', 'exam'] : ['exam']

    const next = marksheet.map((r) => ({ ...r }))
    let applied = 0
    let ignored = 0
    let outOfRange = 0

    matrix.forEach((cells, r) => {
      const target = next[index + r]
      if (!target) {
        outOfRange += cells.length
        return
      }
      cells.forEach((cell, c) => {
        const targetField = fields[c]
        if (!targetField) return
        const parsed = parseMarkCell(cell)
        if (parsed.ok) {
          target[targetField] = parsed.value
          applied += 1
        } else {
          ignored += 1
        }
      })
    })

    if (applied === 0) {
      notify('warning', 'Nothing was pasted', 'Use numbers or blank cells. Text such as “absent” is not accepted as a mark.')
      return
    }

    ensureSnapshot(`paste marks into ${course.code}`)
    editMarks(course.code, next)
    if (activityTimer.current) window.clearTimeout(activityTimer.current)
    logActivity(`pasted ${applied} mark${applied === 1 ? '' : 's'} into ${course.code} ${course.title}`)

    const parts = [`${applied} cell${applied === 1 ? '' : 's'} pasted`]
    if (ignored > 0) parts.push(`${ignored} non-numeric cell${ignored === 1 ? '' : 's'} ignored`)
    if (outOfRange > 0) parts.push(`${outOfRange} cell${outOfRange === 1 ? '' : 's'} past the last row ignored`)
    const summary = parts.join(' · ')
    setPastedHint(summary)
    if (ignored > 0 || outOfRange > 0) notify('warning', 'Paste finished with warnings', summary)
    else notify('success', 'Pasted from clipboard', summary)
  }

  const listProblems = () => {
    const invalid = marksheet
      .map((row, index) => ({ row, index, ev: evaluateMark({ ca: row.ca, exam: row.exam }) }))
      .filter(({ ev }) => ev.status === 'invalid')
    const missing = marksheet.filter((row) => evaluateMark({ ca: row.ca, exam: row.exam }).status === 'missing')
    return { invalid, missing }
  }
  const problems = listProblems()

  const fillAllValid = () => {
    // Convenience used only for CSN 309 (untouched demo sheet): copies nothing, just opens the import wizard.
    go('import-export', { courseCode: course.code })
  }

  const canSubmit = !locked && canSubmitForReview(view.counts)
  const completePct = view.counts.registered > 0 ? view.counts.complete / view.counts.registered : 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mark Entry"
        description="Type marks directly, or paste a block of CA and exam marks copied from Excel. Totals, grades and points are calculated as you type."
        actions={
          <>
            {canUndo && (
              <Button icon={<Undo2 className="h-4 w-4" />} onClick={undo} title="Undo the last marks change">
                Undo last change
              </Button>
            )}
            <Button icon={<ShieldCheck className="h-4 w-4" />} onClick={() => go('results', { courseCode: course.code })}>
              Results & approval
            </Button>
          </>
        }
      />

      {/* Course switcher */}
      <Panel>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <SelectField
            label="Course marksheet"
            value={course.code}
            onChange={(v) => {
              setSelected(v)
              setPastedHint(null)
              setQuery('')
            }}
            options={views.map((v) => ({ value: v.course.code, label: `${v.course.code} — ${v.course.title}` }))}
            className="lg:w-[380px]"
          />
          <div className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-2 pb-2 text-[13px]">
            <span className="text-muted">
              Department <strong className="font-medium text-ink">{course.dept}</strong>
            </span>
            <span className="text-muted">
              Level <strong className="font-medium text-ink">{course.level}</strong>
            </span>
            <span className="text-muted">
              Credits <strong className="font-medium text-ink">{course.credits}</strong>
            </span>
            <span className="text-muted">
              Category <strong className="font-medium text-ink">{course.category}</strong>
            </span>
            <span className="text-muted">
              CA max <strong className="font-medium text-ink">{course.caMax}</strong> · Exam max <strong className="font-medium text-ink">{course.examMax}</strong>
            </span>
          </div>
          <div className="pb-2">
            <StatusBadge status={view.status} />
          </div>
        </div>
      </Panel>

      {reason && (
        <Hint tone={reason.tone}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <span>
              <strong className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5" /> {reason.title}
              </strong>
              <span className="mt-0.5 block">{reason.body}</span>
            </span>
            <button type="button" className="font-semibold underline" onClick={() => go('results', { courseCode: course.code })}>
              Open Results & Transcripts →
            </button>
          </div>
        </Hint>
      )}

      {/* Summary tiles */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SummaryTile label="Registered students" value={String(view.counts.registered)} sub="On this marksheet" tone="neutral" />
        <SummaryTile label="Complete" value={String(view.counts.complete)} sub={view.counts.registered > 0 ? `${Math.round(completePct * 100)}% of the class` : 'No students yet'} tone="success" />
        <SummaryTile label="Missing marks" value={String(view.counts.missing)} sub="Blank CA or exam cells" tone="warning" />
        <SummaryTile label="Invalid marks" value={String(view.counts.invalid)} sub={`Outside 0–${course.caMax} / 0–${course.examMax}`} tone="danger" />
      </div>

      <div className="rounded-xl border border-line bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
          <span className="font-medium text-ink">
            {view.counts.registered === 0 ? 'Waiting for students' : view.counts.complete === view.counts.registered ? 'Every student has a complete, valid mark' : `${view.counts.complete} of ${view.counts.registered} students have complete marks`}
          </span>
          <span className="tnum text-muted">
            Class average (complete rows): <strong className="text-ink">{classStats.average === null ? '—' : classStats.average.toFixed(1)}</strong>
            <span className="mx-2 text-line-strong">|</span>
            Pass rate: <strong className="text-ink">{classStats.passRate === null ? '—' : `${Math.round(classStats.passRate * 100)}%`}</strong>
          </span>
        </div>
        <Progress value={completePct} tone={view.counts.invalid > 0 ? 'danger' : view.counts.missing > 0 ? 'warning' : 'success'} className="mt-3" />
      </div>

      {/* Validation state */}
      {!locked && view.counts.registered > 0 && (view.counts.invalid > 0 || view.counts.missing > 0) && (
        <Hint tone={view.counts.invalid > 0 ? 'danger' : 'warning'}>
          <p className="font-semibold">
            {view.counts.invalid > 0
              ? `${view.counts.invalid} mark${view.counts.invalid === 1 ? ' is' : 's are'} outside the allowed range.`
              : `${view.counts.missing} student${view.counts.missing === 1 ? ' is' : 's are'} missing marks.`}
          </p>
          <ul className="mt-1.5 space-y-1 text-[13px]">
            {problems.invalid.slice(0, 4).map(({ row, index, ev }) => (
              <li key={`inv-${row.sn}`}>
                <button type="button" className="underline decoration-danger/40 underline-offset-2 hover:decoration-danger" onClick={() => focusCell(index, row.ca !== null && row.ca > course.caMax ? 'ca' : 'exam')}>
                  Row {row.sn} · {row.name} ({row.studentNumber}): {ev.errors[0] ?? ev.label}
                </button>
              </li>
            ))}
            {problems.invalid.length > 4 && <li>…and {problems.invalid.length - 4} more invalid row(s).</li>}
            {problems.missing.length > 0 && (
              <li>
                Missing CA or exam for {problems.missing.length} student{problems.missing.length === 1 ? '' : 's'}: {problems.missing.slice(0, 3).map((r) => r.name).join(', ')}
                {problems.missing.length > 3 ? ` and ${problems.missing.length - 3} more` : ''}.
              </li>
            )}
          </ul>
          <p className="mt-1.5 text-[13px]">Blank cells stay missing — they are never treated as zero. Nothing can be submitted until every row is complete and valid.</p>
        </Hint>
      )}

      {!locked && view.counts.registered > 0 && view.counts.missing === 0 && view.counts.invalid === 0 && (
        <Hint tone="success">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>
              <strong>All {view.counts.registered} rows are complete and valid.</strong> Submit the marksheet for review when you are ready — approval and publication happen on the next screen.
            </span>
            {!view.wf.submitted && (
              <Button variant="primary" size="sm" icon={<ArrowRight className="h-3.5 w-3.5" />} onClick={() => submitCourse(course.code)}>
                Submit for review
              </Button>
            )}
          </div>
        </Hint>
      )}

      {!locked && view.counts.registered === 0 && (
        <EmptyState icon={<Users className="h-5 w-5" />} title="No students on this marksheet">
          Students appear here once they are registered for {course.code}. You can add students in the register or import a marksheet from Excel.
        </EmptyState>
      )}

      {/* Spreadsheet */}
      <Panel padded={false}>
        <div className="flex flex-col gap-3 border-b border-line p-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="w-full xl:w-80">
            <SearchInput value={query} onChange={setQuery} placeholder="Find a student in this marksheet…" />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
            {!locked && (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-sunken px-2.5 py-1.5">
                <ClipboardPaste className="h-3.5 w-3.5 text-primary" />
                Copy CA + Exam columns in Excel, click the first CA cell and paste
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-sunken px-2.5 py-1.5">
              <Info className="h-3.5 w-3.5 text-muted" />
              Enter or ↑/↓ moves between rows
            </span>
          </div>
        </div>

        {pastedHint && (
          <div className="flex items-center justify-between gap-3 border-b border-primary-line bg-primary-soft/40 px-4 py-2.5 text-[13px] text-primary-dark">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" /> {pastedHint}. Check the rows below, then Undo if anything looks wrong.
            </span>
            <button type="button" className="font-medium underline" onClick={() => setPastedHint(null)}>
              Dismiss
            </button>
          </div>
        )}

        <TableWrap className="rounded-none border-0">
          <table className="w-full min-w-[1000px] border-collapse">
            <thead>
              <tr>
                <Th align="right" className="w-14">S/N</Th>
                <Th className="w-36">Student no.</Th>
                <Th>Student name</Th>
                <Th align="center" className="w-32">CA / {course.caMax}</Th>
                <Th align="center" className="w-32">Exam / {course.examMax}</Th>
                <Th align="right" className="w-24">Total / 100</Th>
                <Th align="center" className="w-20">Grade</Th>
                <Th align="right" className="w-20">Points</Th>
                <Th className="w-44">Status</Th>
              </tr>
            </thead>
            <tbody>
              {visible.map(({ row, index, ev }) => {
                const complete = ev.status === 'complete'
                const caBad = ev.status === 'invalid' && (row.ca === null || row.ca < 0 || row.ca > course.caMax)
                const examBad = ev.status === 'invalid' && (row.exam === null || row.exam < 0 || row.exam > course.examMax)
                return (
                  <tr key={`${row.studentNumber}-${row.sn}`} className={ev.status === 'invalid' ? 'bg-danger-soft/25' : 'hover:bg-sunken/70'}>
                    <Td align="right" className="tnum text-[13px] text-muted">{row.sn}</Td>
                    <Td><span className="font-mono text-[13px] font-medium">{row.studentNumber}</span></Td>
                    <Td className="font-medium">{row.name}</Td>
                    <Td align="center">
                      <MarkCell
                        value={row.ca}
                        disabled={locked}
                        invalid={caBad}
                        max={course.caMax}
                        label={`CA for ${row.name}`}
                        inputRef={registerRef(index, 'ca')}
                        onChange={(raw) => updateRow(index, 'ca', raw)}
                        onKeyDown={(e) => handleKeyDown(e, index, 'ca')}
                        onPaste={(e) => handlePaste(e, index, 'ca')}
                        onFocus={() => { snapshotTakenRef.current = false }}
                        registerKey={`${index}-ca`}
                        focusKey="ca"
                      />
                    </Td>
                    <Td align="center">
                      <MarkCell
                        value={row.exam}
                        disabled={locked}
                        invalid={examBad}
                        max={course.examMax}
                        label={`Exam for ${row.name}`}
                        inputRef={registerRef(index, 'exam')}
                        onChange={(raw) => updateRow(index, 'exam', raw)}
                        onKeyDown={(e) => handleKeyDown(e, index, 'exam')}
                        onPaste={(e) => handlePaste(e, index, 'exam')}
                        onFocus={() => { snapshotTakenRef.current = false }}
                        registerKey={`${index}-exam`}
                        focusKey="exam"
                      />
                    </Td>
                    <Td align="right" className="tnum font-semibold">
                      {complete && ev.total !== null ? ev.total.toFixed(0) : <span className="font-normal text-muted">—</span>}
                    </Td>
                    <Td align="center">
                      {complete && ev.grade ? (
                        <span className={`inline-flex min-w-9 items-center justify-center rounded-md px-2 py-0.5 font-mono text-[13px] font-semibold ${ev.grade === 'F' ? 'bg-danger-soft text-danger-dark' : 'bg-primary-soft text-primary-dark'}`}>{ev.grade}</span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </Td>
                    <Td align="right" className="tnum text-[13px]">
                      {complete && ev.points !== null ? ev.points.toFixed(1) : <span className="text-muted">—</span>}
                    </Td>
                    <Td>
                      <Badge tone={rowTone(ev.status)} title={ev.errors.join(' ')}>{ev.label}</Badge>
                    </Td>
                  </tr>
                )
              })}
              {visible.length === 0 && marksheet.length > 0 && (
                <tr>
                  <Td className="py-8 text-center text-muted" align="center">
                    No student matches “{query}”.
                  </Td>
                </tr>
              )}
            </tbody>
          </table>
        </TableWrap>

        <div className="flex flex-col gap-2 px-4 py-3 text-xs text-muted md:flex-row md:items-center md:justify-between">
          <span>
            Showing <strong className="text-ink-soft">{visible.length}</strong> of <strong className="text-ink-soft">{marksheet.length}</strong> rows.
            {locked ? ' Marksheet is locked.' : ' Changes save automatically and can be undone.'}
          </span>
          <span className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-success" /> Complete</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-warning" /> Missing (blank ≠ 0)</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-danger" /> Invalid (out of range)</span>
          </span>
        </div>
      </Panel>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs leading-5 text-muted">
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />
          Bulk edits from the import wizard are recorded in Recent activity and can also be undone. Need to load many marks at once?
        </p>
        <Button size="sm" onClick={fillAllValid} icon={<ArrowRight className="h-3.5 w-3.5" />}>
          Import marks from Excel
        </Button>
      </div>
    </div>
  )
}

function SummaryTile({ label, value, sub, tone }: { label: string; value: string; sub: string; tone: 'neutral' | 'success' | 'warning' | 'danger' }) {
  const valueTone =
    tone === 'success' ? 'text-success-dark' : tone === 'warning' ? 'text-warning-dark' : tone === 'danger' ? 'text-danger-dark' : 'text-ink'
  const barTone =
    tone === 'success' ? 'bg-success' : tone === 'warning' ? 'bg-warning' : tone === 'danger' ? 'bg-danger' : 'bg-navy-500'
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${barTone}`} aria-hidden />
        <p className="text-[13px] font-medium text-muted">{label}</p>
      </div>
      <p className={`tnum mt-1.5 font-display text-[28px] font-semibold leading-8 ${valueTone}`}>{value}</p>
      <p className="mt-0.5 text-xs text-muted">{sub}</p>
    </div>
  )
}

function MarkCell({
  value,
  disabled,
  invalid,
  max,
  label,
  inputRef,
  onChange,
  onKeyDown,
  onPaste,
  onFocus,
  registerKey,
  focusKey,
}: {
  value: number | null
  disabled: boolean
  invalid: boolean
  max: number
  label: string
  inputRef: (el: HTMLInputElement | null) => void
  onChange: (raw: string) => void
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void
  onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => void
  onFocus: () => void
  registerKey: string
  focusKey: Field
}) {
  const [draft, setDraft] = React.useState<string>(value === null ? '' : String(value))
  const [focused, setFocused] = React.useState(false)

  React.useEffect(() => {
    if (!focused) setDraft(value === null ? '' : String(value))
  }, [value, focused])

  React.useEffect(() => {
    setDraft(value === null ? '' : String(value))
    // Reset draft when the row identity changes (e.g. course switch / re-import).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registerKey])

  return (
    <input
      ref={inputRef}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      aria-label={label}
      aria-invalid={invalid || undefined}
      disabled={disabled}
      value={draft}
      placeholder="—"
      data-focus-key={focusKey}
      onFocus={(e) => {
        setFocused(true)
        onFocus()
        e.currentTarget.select()
      }}
      onBlur={() => {
        setFocused(false)
        // Normalise the display value on blur.
        setDraft(value === null ? '' : String(value))
      }}
      onChange={(e) => {
        const raw = e.target.value
        // Allow digits, one decimal point and an optional leading minus while typing.
        if (!/^-?\d*\.?\d*$/.test(raw)) return
        setDraft(raw)
        if (raw.trim() === '') {
          onChange('')
          return
        }
        if (raw === '-' || raw === '.' || raw === '-.') return
        const n = Number(raw)
        if (Number.isFinite(n)) onChange(raw)
      }}
      onKeyDown={onKeyDown}
      onPaste={onPaste}
      title={`${label} (0–${max})`}
      className={[
        'tnum h-9 w-20 rounded-lg border text-center font-mono text-sm font-medium transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-primary/30',
        disabled ? 'cursor-not-allowed border-line bg-sunken text-ink-soft' : 'bg-surface text-ink',
        invalid
          ? 'border-danger bg-danger-soft text-danger-dark focus:border-danger focus:ring-danger/25'
          : !disabled
            ? 'border-line-strong hover:border-muted focus:border-primary'
            : '',
      ].join(' ')}
    />
  )
}
