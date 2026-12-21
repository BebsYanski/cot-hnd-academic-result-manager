import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Undo2,
  FileSpreadsheet,
  Download,
  Send,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  Keyboard,
  BookOpen,
  ClipboardPaste,
  X,
  PencilLine,
} from 'lucide-react'

import { Shell, NavKey } from '../shared/arm/Shell'
import { Button, Picker, Progress, Badge, Modal, EmptyState, StatusBadge } from '../shared/arm/ui'
import { CSN201_MARKS, MarkRow, gradeFor, GRADE_SCALE } from '../shared/arm/data'

type Props = Partial<typeof args> & { onNavigate?: (k: NavKey) => void }

export default function MarkEntry(props: Props) {
  const { state, maxCA, maxExam, showSidePanel, onNavigate } = { ...args, ...props }
  const [rows, setRows] = useState<MarkRow[]>(CSN201_MARKS)
  const [history, setHistory] = useState<MarkRow[][]>([])
  const [save, setSave] = useState<'saved' | 'saving'>('saved')
  const [savedAt, setSavedAt] = useState('10:14')
  const [filter, setFilter] = useState<'all' | 'missing' | 'invalid'>('all')
  const [pending, setPending] = useState<{ next: MarkRow[]; count: number; replaced: { name: string; field: string; from: number; to: number | null }[] } | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [submitOpen, setSubmitOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const cells = useRef<Record<string, HTMLInputElement | null>>({})

  const evaluated = useMemo(() => rows.map((r) => evaluate(r, maxCA, maxExam)), [rows, maxCA, maxExam])
  const complete = evaluated.filter((e) => e.kind === 'complete').length
  const missing = evaluated.filter((e) => e.kind === 'missing').length
  const invalid = evaluated.filter((e) => e.kind === 'invalid').length
  const pct = Math.round((complete / rows.length) * 100)
  const allDone = complete === rows.length

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  function commit(next: MarkRow[]) {
    setHistory((h) => [...h.slice(-19), rows])
    setRows(next)
    setSave('saving')
    setTimeout(() => {
      setSave('saved')
      const d = new Date()
      setSavedAt(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`)
    }, 700)
  }

  function setCell(i: number, field: 'ca' | 'exam', raw: string) {
    const v = raw.trim() === '' ? null : Number(raw)
    if (raw.trim() !== '' && Number.isNaN(v)) return
    commit(rows.map((r, j) => (j === i ? { ...r, [field]: v } : r)))
  }

  function undo() {
    if (!history.length) return
    setRows(history[history.length - 1])
    setHistory((h) => h.slice(0, -1))
    setToast('Last change undone.')
  }

  function focus(r: number, c: number) {
    const el = cells.current[`${r}-${c}`]
    if (el) {
      el.focus()
      el.select()
    }
  }

  function onKey(e: React.KeyboardEvent<HTMLInputElement>, r: number, c: number) {
    if (e.key === 'ArrowDown' || e.key === 'Enter') {
      e.preventDefault()
      focus(Math.min(rows.length - 1, r + 1), c)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      focus(Math.max(0, r - 1), c)
    } else if (e.key === 'ArrowRight' && e.currentTarget.selectionEnd === e.currentTarget.value.length) {
      if (c === 0) { e.preventDefault(); focus(r, 1) }
    } else if (e.key === 'ArrowLeft' && e.currentTarget.selectionStart === 0) {
      if (c === 1) { e.preventDefault(); focus(r, 0) }
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault()
      undo()
    }
  }

  function onPaste(e: React.ClipboardEvent<HTMLInputElement>, r: number, c: number) {
    const text = e.clipboardData.getData('text')
    if (!/[\t\n]/.test(text.trim())) return // single value: normal paste
    e.preventDefault()
    const grid = text.trim().split(/\r?\n/).map((l) => l.split('\t'))
    const next = rows.map((x) => ({ ...x }))
    const replaced: { name: string; field: string; from: number; to: number | null }[] = []
    let count = 0
    grid.forEach((line, dr) => {
      line.forEach((val, dc) => {
        const ri = r + dr
        const ci = c + dc
        if (ri >= next.length || ci > 1) return
        const field = ci === 0 ? 'ca' : 'exam'
        const num = val.trim() === '' ? null : Number(val.trim())
        if (val.trim() !== '' && Number.isNaN(num)) return
        const prev = next[ri][field]
        if (prev !== null && prev !== num) replaced.push({ name: next[ri].name, field: field === 'ca' ? 'CA' : 'Exam', from: prev, to: num })
        next[ri][field] = num
        count++
      })
    })
    if (replaced.length) setPending({ next, count, replaced })
    else {
      commit(next)
      setToast(`Pasted ${count} marks from Excel. Use Undo if this was a mistake.`)
    }
  }

  const visible = rows
    .map((r, i) => ({ r, i, e: evaluated[i] }))
    .filter((x) => filter === 'all' || x.e.kind === filter)

  return (
    <Shell active="marks" onNavigate={onNavigate}>
      <div className="flex flex-col px-4 py-5 sm:px-6 lg:h-full lg:px-8">
        {/* Selection */}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Mark Entry</h1>
          <p className="text-[15px] text-muted">Choose the class and course, then type or paste marks. Totals and grades are worked out for you.</p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-line bg-surface p-4 md:grid-cols-3 xl:grid-cols-[1fr_1fr_0.8fr_1.4fr_2fr]">
          <Picker label="Academic session" value="2024/2025" options={['2024/2025', '2023/2024']} />
          <Picker label="Semester" value="First Semester" options={['First Semester', 'Second Semester']} />
          <Picker label="Level" value="Level 200" options={['Level 200', 'Level 300', 'Level 400']} />
          <Picker label="Department" value="CSN – Computer Science and Network" options={['CSN – Computer Science and Network', 'EPS – Electrical Power Systems', 'SWE – Software Engineering']} />
          <Picker
            label="Course"
            className="col-span-2 md:col-span-2 xl:col-span-1"
            value={state === 'no-course' ? 'Select a course…' : 'CSN201 – Data Structures and Algorithms'}
            options={['Select a course…', 'CSN201 – Data Structures and Algorithms', 'CSN203 – Computer Networks I', 'CSN205 – Digital Logic Design', 'CSN209 – Operating Systems Fundamentals']}
          />
        </div>

        {state === 'no-course' ? (
          <div className="mt-5 rounded-xl border border-line bg-surface">
            <EmptyState
              icon={<PencilLine size={26} />}
              title="Select a course to enter marks"
              body="Choose a course from the list above. The students registered for it will appear here, ready for their CA and examination marks."
            />
          </div>
        ) : (
          <div className="mt-5 grid min-h-0 flex-1 grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
            {/* Sheet */}
            <section className="flex min-h-0 min-w-0 flex-col rounded-xl border border-line bg-surface">
              {/* Sheet header */}
              <div className="flex flex-col gap-4 border-b border-line px-5 py-4 xl:flex-row xl:items-center xl:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold">CSN201 · Data Structures and Algorithms</h2>
                    <StatusBadge status={submitted ? 'Submitted for Review' : allDone ? 'Completed' : invalid ? 'Needs Attention' : 'In Progress'} />
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                    <span aria-live="polite" className="inline-flex items-center gap-1.5">
                      {save === 'saving' ? (
                        <><Loader2 size={14} className="animate-spin text-primary" /> Saving…</>
                      ) : (
                        <><CheckCircle2 size={14} className="text-success" /> All changes saved at {savedAt}</>
                      )}
                    </span>
                    <span className="hidden sm:inline">·</span>
                    <span>{rows.length} registered students</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm" icon={<Undo2 size={15} />} onClick={undo} disabled={!history.length}>
                    Undo{history.length ? ` (${history.length})` : ''}
                  </Button>
                  <Button variant="secondary" size="sm" icon={<FileSpreadsheet size={15} />} onClick={() => onNavigate?.('import')}>
                    Import Excel File
                  </Button>
                  <Button variant="secondary" size="sm" icon={<Download size={15} />}>Export</Button>
                  <Button size="sm" icon={<Send size={15} />} disabled={!allDone || submitted} onClick={() => setSubmitOpen(true)}>
                    {submitted ? 'Submitted' : 'Submit for Review'}
                  </Button>
                </div>
              </div>

              {/* Completion + filters */}
              <div className="flex flex-col gap-3 border-b border-line px-5 py-3 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="text-sm">
                    <span className="tabular font-semibold">{complete} of {rows.length}</span>{' '}
                    <span className="text-muted">students have complete marks</span>
                  </div>
                  <Progress value={pct} tone={allDone ? 'success' : 'info'} className="max-w-[180px]" />
                </div>
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Show">
                  {([
                    ['all', `All ${rows.length}`],
                    ['missing', `Missing marks ${missing}`],
                    ['invalid', `Out of range ${invalid}`],
                  ] as const).map(([k, l]) => (
                    <button
                      key={k}
                      role="tab"
                      aria-selected={filter === k}
                      onClick={() => setFilter(k)}
                      className={`h-8 rounded-full border px-3 text-[13px] font-semibold transition-colors ${
                        filter === k
                          ? k === 'invalid'
                            ? 'border-danger bg-danger-soft text-danger'
                            : k === 'missing'
                            ? 'border-warning-strong bg-warning-soft text-warning'
                            : 'border-ink bg-ink text-white'
                          : 'border-line-strong text-muted hover:bg-canvas'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              {!allDone && !submitted && (
                <div className="flex items-start gap-2 border-b border-line bg-warning-soft/60 px-5 py-2.5 text-sm">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0 text-warning" />
                  <span>
                    Check that all students have complete marks before submitting.{' '}
                    {invalid > 0 && <strong className="font-semibold">{invalid} mark is above the maximum allowed.</strong>}
                  </span>
                </div>
              )}

              {/* Table */}
              <div className="max-h-[560px] min-h-0 flex-1 overflow-auto lg:max-h-none">
                <table className="w-full min-w-[760px] border-separate border-spacing-0 text-sm">
                  <thead>
                    <tr>
                      {['S/N', 'Student number', 'Student name', `CA /${maxCA}`, `Exam /${maxExam}`, 'Total /100', 'Grade', 'Status'].map((h, i) => (
                        <th
                          key={h}
                          className={`sticky top-0 z-10 whitespace-nowrap border-b border-line-strong bg-canvas px-3 py-2.5 text-xs font-semibold text-muted ${
                            i >= 3 && i <= 6 ? 'text-center' : 'text-left'
                          } ${i === 3 || i === 4 ? 'w-28 bg-primary-soft text-primary' : ''}`}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map(({ r, i, e }) => (
                      <tr key={r.id} className="group">
                        <td className="tabular border-b border-line px-3 py-1.5 text-muted">{i + 1}</td>
                        <td className="border-b border-line px-3 py-1.5 font-mono text-[13px]">{r.id}</td>
                        <td className="border-b border-line px-3 py-1.5 font-medium whitespace-nowrap">{r.name}</td>
                        {(['ca', 'exam'] as const).map((f, c) => {
                          const max = f === 'ca' ? maxCA : maxExam
                          const v = r[f]
                          const bad = v !== null && (v < 0 || v > max)
                          const empty = v === null
                          return (
                            <td key={f} className="border-b border-line px-1.5 py-1">
                              <input
                                ref={(el) => { cells.current[`${i}-${c}`] = el }}
                                inputMode="decimal"
                                aria-label={`${f === 'ca' ? 'CA' : 'Exam'} mark for ${r.name}`}
                                aria-invalid={bad}
                                value={v ?? ''}
                                placeholder="—"
                                onChange={(ev) => setCell(i, f, ev.target.value)}
                                onKeyDown={(ev) => onKey(ev, i, c)}
                                onPaste={(ev) => onPaste(ev, i, c)}
                                onFocus={(ev) => ev.currentTarget.select()}
                                disabled={submitted}
                                className={`tabular h-10 w-full rounded-md border text-center text-[15px] font-semibold outline-none transition-[border-color,background-color,box-shadow] duration-150 focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary/25 disabled:opacity-70 ${
                                  bad
                                    ? 'border-danger bg-danger-soft text-danger'
                                    : empty
                                    ? 'border-warning-strong/50 bg-warning-soft/60 placeholder:text-warning'
                                    : 'border-transparent bg-transparent hover:border-line-strong'
                                }`}
                              />
                            </td>
                          )
                        })}
                        <td className="tabular border-b border-line px-3 py-1.5 text-center font-semibold">{e.total ?? <span className="text-subtle">—</span>}</td>
                        <td className="border-b border-line px-3 py-1.5 text-center">
                          {e.grade ? (
                            <span className={`inline-block min-w-8 rounded px-1.5 py-0.5 text-[13px] font-bold ${e.grade === 'F' ? 'bg-danger-soft text-danger' : 'bg-canvas text-ink'}`}>{e.grade}</span>
                          ) : (
                            <span className="text-subtle">—</span>
                          )}
                        </td>
                        <td className="border-b border-line px-3 py-1.5">
                          {e.kind === 'complete' ? (
                            <Badge tone="success">Complete</Badge>
                          ) : e.kind === 'invalid' ? (
                            <Badge tone="danger">{e.note}</Badge>
                          ) : (
                            <Badge tone="warning">{e.note}</Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                    {visible.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-4 py-12 text-center text-muted">
                          <CheckCircle2 size={22} className="mx-auto mb-2 text-success" />
                          Nothing to fix here. Every student in this view has valid marks.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Side panel */}
            {showSidePanel && (
              <aside className="flex min-w-0 flex-col gap-4 lg:min-h-0 lg:overflow-y-auto">
                <section className="rounded-xl border border-line bg-surface p-5">
                  <div className="flex items-center gap-2 text-sm font-semibold"><BookOpen size={16} className="text-primary" /> Course information</div>
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                    {[
                      ['Lecturer', 'Dr. F. Tabi'],
                      ['Credit value', '4 credits'],
                      ['Course type', 'Core'],
                      ['Level', '200 · CSN'],
                      ['Maximum CA', `${maxCA} marks`],
                      ['Maximum exam', `${maxExam} marks`],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-xs text-muted">{k}</dt>
                        <dd className="font-semibold">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-4 border-t border-line pt-3">
                    <div className="mb-2 text-xs font-semibold text-muted">Grading scale</div>
                    <div className="grid grid-cols-4 gap-1 text-center text-xs">
                      {GRADE_SCALE.map((g) => (
                        <div key={g.grade} className="rounded bg-canvas px-1 py-1">
                          <div className="font-bold">{g.grade}</div>
                          <div className="tabular text-muted">{g.min}+</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                <section className="rounded-xl border border-line bg-surface p-5">
                  <div className="text-sm font-semibold">How to enter marks</div>
                  <ol className="mt-3 space-y-2.5 text-sm text-muted">
                    {[
                      'Click a CA or Exam box and type the mark.',
                      'Press Enter to move to the next student.',
                      'Totals and grades appear automatically.',
                      'Amber boxes are still empty. Red boxes are above the maximum.',
                      'When every student is complete, click Submit for Review.',
                    ].map((t, n) => (
                      <li key={t} className="flex gap-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[11px] font-bold text-primary">{n + 1}</span>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ol>
                </section>

                <section className="rounded-xl border border-line bg-surface p-5">
                  <div className="flex items-center gap-2 text-sm font-semibold"><ClipboardPaste size={16} className="text-primary" /> Pasting from Excel</div>
                  <p className="mt-2 text-sm text-muted">Copy the CA and Exam columns in Excel, click the first CA box here, and paste. If any existing marks would change, you will be asked first.</p>
                </section>

                <section className="rounded-xl border border-line bg-surface p-5">
                  <div className="flex items-center gap-2 text-sm font-semibold"><Keyboard size={16} className="text-primary" /> Keyboard</div>
                  <ul className="mt-3 space-y-2 text-sm">
                    {[
                      ['Enter / ↓', 'Next student'],
                      ['↑', 'Previous student'],
                      ['← →', 'Switch CA / Exam'],
                      ['Ctrl + Z', 'Undo last change'],
                    ].map(([k, v]) => (
                      <li key={k} className="flex items-center justify-between gap-3">
                        <kbd className="rounded border border-line-strong bg-canvas px-1.5 py-0.5 font-mono text-xs">{k}</kbd>
                        <span className="text-muted">{v}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </aside>
            )}
          </div>
        )}
      </div>

      {/* Paste confirmation */}
      <Modal
        open={!!pending}
        onClose={() => setPending(null)}
        title={`This paste would change ${pending?.replaced.length ?? 0} existing marks`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPending(null)}>Cancel, keep existing marks</Button>
            <Button
              onClick={() => {
                if (pending) {
                  commit(pending.next)
                  setToast(`Pasted ${pending.count} marks. ${pending.replaced.length} existing marks were replaced — use Undo to restore them.`)
                }
                setPending(null)
              }}
            >
              Replace {pending?.replaced.length} marks
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">Existing marks are never replaced without your permission. Please check the changes below.</p>
        <ul className="mt-4 max-h-56 divide-y divide-line overflow-y-auto rounded-lg border border-line">
          {pending?.replaced.map((x, k) => (
            <li key={k} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
              <span className="truncate font-medium">{x.name} · {x.field}</span>
              <span className="tabular shrink-0"><s className="text-muted">{x.from}</s> → <strong>{x.to ?? 'empty'}</strong></span>
            </li>
          ))}
        </ul>
      </Modal>

      {/* Submit confirmation */}
      <Modal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        title="Submit CSN201 marks for review?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSubmitOpen(false)}>Not yet</Button>
            <Button onClick={() => { setSubmitted(true); setSubmitOpen(false); setToast('CSN201 submitted for review. The Head of Department has been notified.') }}>Submit for Review</Button>
          </>
        }
      >
        <p className="text-[15px]">All {rows.length} students have complete, valid marks. After submitting, the marksheet is locked for editing until it is reviewed. You can ask for it to be reopened if a correction is needed.</p>
      </Modal>

      {toast && (
        <div role="status" className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-lg bg-ink px-4 py-3 text-sm text-white shadow-xl" style={{ animation: 'armToast 200ms cubic-bezier(0.23,1,0.32,1)' }}>
          <style>{`@keyframes armToast{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#6fd19c]" />
          <span className="flex-1">{toast}</span>
          <button onClick={() => setToast(null)} aria-label="Dismiss" className="text-white/70 hover:text-white"><X size={16} /></button>
        </div>
      )}
    </Shell>
  )
}

export const args = {
  state: 'default',
  maxCA: 30,
  maxExam: 70,
  showSidePanel: true,
}

export const argTypes = {
  state: { control: 'select', options: ['default', 'no-course'] },
  maxCA: { control: 'number' },
  maxExam: { control: 'number' },
  showSidePanel: { control: 'boolean' },
}

function evaluate(r: MarkRow, maxCA: number, maxExam: number) {
  const caBad = r.ca !== null && (r.ca < 0 || r.ca > maxCA)
  const exBad = r.exam !== null && (r.exam < 0 || r.exam > maxExam)
  if (caBad) return { kind: 'invalid' as const, note: `CA above ${maxCA}`, total: null, grade: null }
  if (exBad) return { kind: 'invalid' as const, note: `Exam above ${maxExam}`, total: null, grade: null }
  if (r.ca === null && r.exam === null) return { kind: 'missing' as const, note: 'No marks yet', total: null, grade: null }
  if (r.ca === null) return { kind: 'missing' as const, note: 'Missing CA', total: null, grade: null }
  if (r.exam === null) return { kind: 'missing' as const, note: 'Missing exam', total: null, grade: null }
  const total = Math.round((r.ca + r.exam) * 10) / 10
  return { kind: 'complete' as const, note: '', total, grade: gradeFor(Math.round(total)).grade }
}
