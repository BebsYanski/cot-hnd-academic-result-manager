import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  CheckCircle2,
  Loader2,
  Undo2,
  FileSpreadsheet,
  ClipboardPaste,
  Search,
  Send,
  Download,
  AlertTriangle,
  Info,
  Keyboard,
} from 'lucide-react'
import { AppShell, type NavKey } from '../shared/arm/AppShell'
import { Button, Badge, SelectField, Panel, Progress, StatusBadge, type Tone } from '../shared/arm/ui'
import { Dialog } from '../shared/arm/Dialog'
import { MARKSHEET, SESSION, COURSES, type MarkRow } from '../shared/arm/data'
import { CA_MAX, EXAM_MAX, GRADE_SCALE, gradeFor } from '../shared/arm/grading'

type Props = Partial<typeof args> & { onNavigate?: (key: NavKey) => void }

export default function MarkEntry(props: Props) {
  const { state, filter: initialFilter, showGuide, onNavigate } = { ...args, ...props }
  const course = COURSES[0]
  const [rows, setRows] = useState<MarkRow[]>(() =>
    state === 'not-started' ? MARKSHEET.map((r) => ({ ...r, ca: null, exam: null })) : MARKSHEET,
  )
  const [history, setHistory] = useState<{ label: string; rows: MarkRow[] }[]>([])
  const [save, setSave] = useState<'saved' | 'saving'>(state === 'saving' ? 'saving' : 'saved')
  const [savedAt, setSavedAt] = useState('10:42')
  const [filter, setFilter] = useState(initialFilter)
  const [query, setQuery] = useState('')
  const [paste, setPaste] = useState<PendingPaste | null>(state === 'paste-confirm' ? SAMPLE_PASTE : null)
  const [submitOpen, setSubmitOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const tableRef = useRef<HTMLDivElement>(null)
  const saveTimer = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    setRows(state === 'not-started' ? MARKSHEET.map((r) => ({ ...r, ca: null, exam: null })) : MARKSHEET)
    setPaste(state === 'paste-confirm' ? SAMPLE_PASTE : null)
    setSave(state === 'saving' ? 'saving' : 'saved')
  }, [state])

  const checked = useMemo(() => rows.map((r) => ({ ...r, check: checkRow(r) })), [rows])
  const complete = checked.filter((r) => r.check.kind === 'complete').length
  const missing = checked.filter((r) => r.check.kind === 'missing').length
  const invalid = checked.filter((r) => r.check.kind === 'invalid').length
  const allDone = complete === rows.length

  const visible = checked.filter((r) => {
    if (filter === 'missing' && r.check.kind !== 'missing') return false
    if (filter === 'attention' && r.check.kind !== 'invalid') return false
    if (query && !`${r.id} ${r.name}`.toLowerCase().includes(query.toLowerCase())) return false
    return true
  })

  function commit(next: MarkRow[], label: string) {
    setHistory((h) => [...h.slice(-19), { label, rows }])
    setRows(next)
    setSave('saving')
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      setSave('saved')
      const d = new Date()
      setSavedAt(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`)
    }, 700)
  }

  function setCell(sn: number, col: 'ca' | 'exam', raw: string) {
    const v = raw.trim() === '' ? null : Number(raw)
    if (raw.trim() !== '' && Number.isNaN(v)) return
    const row = rows.find((r) => r.sn === sn)
    if (!row || row[col] === v) return
    commit(
      rows.map((r) => (r.sn === sn ? { ...r, [col]: v } : r)),
      `${col === 'ca' ? 'CA' : 'exam'} mark for ${row.name}`,
    )
  }

  function undo() {
    const last = history[history.length - 1]
    if (!last) return
    setRows(last.rows)
    setHistory((h) => h.slice(0, -1))
    setToast(`Undone: ${last.label}`)
    setTimeout(() => setToast(null), 2500)
  }

  function focusCell(rowIdx: number, col: number) {
    const el = tableRef.current?.querySelector<HTMLInputElement>(`input[data-r="${rowIdx}"][data-c="${col}"]`)
    el?.focus()
    el?.select()
  }

  function onKey(e: React.KeyboardEvent<HTMLInputElement>, rowIdx: number, col: number) {
    if (e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault()
      focusCell(rowIdx + 1, col)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      focusCell(rowIdx - 1, col)
    } else if (e.key === 'ArrowRight' && e.currentTarget.selectionStart === e.currentTarget.value.length) {
      focusCell(rowIdx, col + 1)
    } else if (e.key === 'ArrowLeft' && e.currentTarget.selectionStart === 0) {
      focusCell(rowIdx, col - 1)
    }
  }

  function onPaste(e: React.ClipboardEvent<HTMLInputElement>, rowIdx: number, col: 'ca' | 'exam') {
    const text = e.clipboardData.getData('text')
    const values = text.split(/\r?\n/).map((l) => l.split('\t')[0].trim()).filter((v) => v !== '')
    if (values.length < 2) return
    e.preventDefault()
    const changes = values.slice(0, visible.length - rowIdx).map((v, i) => {
      const r = visible[rowIdx + i]
      return { sn: r.sn, name: r.name, id: r.id, old: r[col], next: Number(v) }
    })
    setPaste({ col, startRow: visible[rowIdx].sn, changes })
  }

  function applyPaste(onlyEmpty: boolean) {
    if (!paste) return
    const map = new Map(paste.changes.filter((c) => !onlyEmpty || c.old === null).map((c) => [c.sn, c.next]))
    commit(
      rows.map((r) => (map.has(r.sn) ? { ...r, [paste.col]: map.get(r.sn)! } : r)),
      `pasted ${map.size} ${paste.col === 'ca' ? 'CA' : 'exam'} marks`,
    )
    setToast(`${map.size} marks pasted. You can undo this.`)
    setTimeout(() => setToast(null), 3000)
    setPaste(null)
  }

  const overwrites = paste?.changes.filter((c) => c.old !== null && c.old !== c.next) ?? []

  return (
    <AppShell active="marks" onNavigate={onNavigate}>
      <div className="flex min-h-full flex-col">
        {/* Selection bar */}
        <div className="border-b border-line bg-surface px-4 py-4 md:px-8">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            <SelectField label="Academic session" value={SESSION.year} options={['2024/2025', '2023/2024']} />
            <SelectField label="Semester" value={SESSION.semester} options={['First Semester', 'Second Semester']} />
            <SelectField label="Level" value="Level 300" options={['Level 200', 'Level 300', 'Level 400']} />
            <SelectField label="Department" value="CSN – Computer Science and Network" options={['CSN – Computer Science and Network', 'EPS – Electrical Power Systems', 'SWE – Software Engineering']} />
            <SelectField
              label="Course"
              value={`${course.code} – ${course.title}`}
              options={COURSES.filter((c) => c.dept === 'CSN').map((c) => `${c.code} – ${c.title}`)}
              className="col-span-2 md:col-span-1"
            />
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-6 p-4 md:p-8 xl:flex-row">
          {/* Main work area */}
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            {/* Course heading + completion */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-semibold tracking-tight">
                    {course.code} · {course.title}
                  </h1>
                  <StatusBadge status={state === 'not-started' ? 'Not Started' : allDone ? 'Completed' : invalid ? 'Needs Attention' : 'In Progress'} />
                </div>
                <div className="mt-3 flex max-w-md items-center gap-3">
                  <Progress value={complete / rows.length} tone={allDone ? 'success' : 'info'} />
                  <p className="shrink-0 text-sm font-medium text-ink tabular">
                    {complete} of {rows.length} students have complete marks
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm" aria-live="polite">
                {save === 'saving' ? (
                  <span className="flex items-center gap-2 text-muted">
                    <Loader2 className="h-4 w-4 animate-spin" /> Saving…
                  </span>
                ) : (
                  <span className="flex items-center gap-2 text-success">
                    <CheckCircle2 className="h-4 w-4" /> All changes saved at {savedAt}
                  </span>
                )}
              </div>
            </div>

            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-lg border border-line-strong bg-surface p-0.5" role="tablist" aria-label="Show">
                {[
                  { k: 'all', label: `All students (${rows.length})` },
                  { k: 'missing', label: `Missing marks (${missing})` },
                  { k: 'attention', label: `Needs attention (${invalid})` },
                ].map((f) => (
                  <button
                    key={f.k}
                    role="tab"
                    aria-selected={filter === f.k}
                    onClick={() => setFilter(f.k)}
                    className={`whitespace-nowrap rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                      filter === f.k ? 'bg-primary-soft text-primary' : 'text-ink-soft hover:bg-sunken'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="relative min-w-[180px] flex-1 sm:max-w-[240px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Find a student"
                  className="h-9 w-full rounded-lg border border-line-strong bg-surface pl-9 pr-3 text-sm"
                />
              </div>
              <div className="ml-auto flex flex-wrap gap-2">
                <Button size="sm" variant="ghost" icon={<Undo2 className="h-4 w-4" />} onClick={undo} disabled={!history.length}>
                  Undo
                </Button>
                <Button size="sm" icon={<FileSpreadsheet className="h-4 w-4" />} onClick={() => onNavigate?.('import')}>
                  Import Excel File
                </Button>
                <Button size="sm" icon={<Download className="h-4 w-4" />}>Export Marksheet</Button>
              </div>
            </div>

            {invalid > 0 && filter !== 'attention' && (
              <div className="flex flex-wrap items-center gap-3 rounded-lg border border-danger-line bg-danger-soft px-4 py-3 text-sm">
                <AlertTriangle className="h-4 w-4 shrink-0 text-danger" />
                <span className="min-w-0 flex-1 text-ink-soft">
                  <span className="font-medium text-danger">{invalid} mark{invalid > 1 ? 's are' : ' is'} above the allowed maximum.</span> CA is out of {CA_MAX} and exam is out of {EXAM_MAX}.
                </span>
                <button onClick={() => setFilter('attention')} className="font-medium text-danger underline">
                  Show me
                </button>
              </div>
            )}

            {/* Marksheet */}
            <Panel className="overflow-hidden">
              <div ref={tableRef} className="max-h-[560px] overflow-auto">
                <table className="w-full min-w-[760px] border-collapse text-sm">
                  <thead className="sticky top-0 z-10 bg-sunken">
                    <tr className="border-b border-line-strong text-left text-[13px] text-ink-soft">
                      <th className="w-14 px-4 py-3 font-medium">S/N</th>
                      <th className="w-32 px-3 py-3 font-medium">Student no.</th>
                      <th className="px-3 py-3 font-medium">Student name</th>
                      <th className="w-28 border-l border-line px-3 py-3 font-medium">
                        CA <span className="font-normal text-muted">/ {CA_MAX}</span>
                      </th>
                      <th className="w-28 px-3 py-3 font-medium">
                        Exam <span className="font-normal text-muted">/ {EXAM_MAX}</span>
                      </th>
                      <th className="w-20 border-l border-line px-3 py-3 font-medium">Total</th>
                      <th className="w-16 px-3 py-3 font-medium">Grade</th>
                      <th className="w-40 px-3 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((r, idx) => {
                      const total = r.ca !== null && r.exam !== null ? r.ca + r.exam : null
                      const g = r.check.kind === 'complete' ? gradeFor(total) : null
                      return (
                        <tr key={r.sn} className="border-b border-line last:border-0 focus-within:bg-primary-soft/50">
                          <td className="px-4 py-1.5 text-muted tabular">{r.sn}</td>
                          <td className="px-3 py-1.5 font-medium text-ink-soft tabular">{r.id}</td>
                          <td className="truncate px-3 py-1.5 text-ink">{r.name}</td>
                          {(['ca', 'exam'] as const).map((col, ci) => {
                            const v = r[col]
                            const max = col === 'ca' ? CA_MAX : EXAM_MAX
                            const bad = v !== null && (v < 0 || v > max)
                            const empty = v === null
                            return (
                              <td key={col} className={`px-2 py-1.5 ${ci === 0 ? 'border-l border-line' : ''}`}>
                                <input
                                  data-r={idx}
                                  data-c={ci}
                                  inputMode="decimal"
                                  aria-label={`${col === 'ca' ? 'CA' : 'Exam'} mark for ${r.name}`}
                                  aria-invalid={bad}
                                  defaultValue={v ?? ''}
                                  key={`${r.sn}-${col}-${v}`}
                                  onBlur={(e) => setCell(r.sn, col, e.target.value)}
                                  onKeyDown={(e) => onKey(e, idx, ci)}
                                  onPaste={(e) => onPaste(e, idx, col)}
                                  placeholder="—"
                                  className={`h-9 w-full rounded-md border px-2.5 text-right tabular outline-none transition-colors duration-150 focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                                    bad
                                      ? 'border-danger bg-danger-soft font-semibold text-danger'
                                      : empty
                                        ? 'border-warning-line bg-warning-soft placeholder:text-warning'
                                        : 'border-transparent bg-transparent hover:border-line-strong'
                                  }`}
                                />
                              </td>
                            )
                          })}
                          <td className="border-l border-line px-3 py-1.5 text-right font-semibold tabular">
                            {r.check.kind === 'complete' ? total : <span className="text-muted">—</span>}
                          </td>
                          <td className={`px-3 py-1.5 font-semibold ${g?.grade === 'F' ? 'text-danger' : 'text-ink'}`}>{g?.grade ?? <span className="text-muted">—</span>}</td>
                          <td className="px-3 py-1.5">
                            <Badge tone={r.check.tone}>{r.check.label}</Badge>
                          </td>
                        </tr>
                      )
                    })}
                    {visible.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-6 py-14 text-center">
                          <CheckCircle2 className="mx-auto h-8 w-8 text-success" />
                          <p className="mt-3 font-medium text-ink">
                            {query ? `No student matches "${query}"` : filter === 'missing' ? 'No missing marks' : 'Nothing needs attention'}
                          </p>
                          <p className="mt-1 text-sm text-muted">
                            {query ? 'Check the spelling, or search by student number instead.' : 'Every student in this view has valid marks.'}
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Panel>

            {/* Submit bar */}
            <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 sm:flex-row sm:items-center">
              <p className="min-w-0 flex-1 text-sm text-ink-soft">
                {allDone
                  ? 'All marks are complete and valid. You can now send this marksheet for review.'
                  : `Before you submit: ${missing ? `${missing} student${missing > 1 ? 's' : ''} still need marks` : ''}${missing && invalid ? ' and ' : ''}${invalid ? `${invalid} mark${invalid > 1 ? 's' : ''} must be corrected` : ''}.`}
              </p>
              <Button variant="primary" icon={<Send className="h-4 w-4" />} disabled={!allDone} onClick={() => setSubmitOpen(true)}>
                Submit for Review
              </Button>
            </div>
          </div>

          {/* Side panel */}
          {showGuide && (
            <aside className="flex w-full shrink-0 flex-col gap-4 xl:w-80">
              <Panel className="p-5">
                <h2 className="text-sm font-semibold text-ink">About this course</h2>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                  <Item k="Credits" v={`${course.credits} credits`} />
                  <Item k="Type" v={course.type} />
                  <Item k="Instructor" v={course.instructor} wide />
                  <Item k="Maximum CA" v={`${course.caMax} marks`} />
                  <Item k="Maximum exam" v={`${course.examMax} marks`} />
                </dl>
              </Panel>

              <Panel className="p-5">
                <h2 className="text-sm font-semibold text-ink">How to enter marks</h2>
                <ol className="mt-3 flex flex-col gap-2.5 text-sm text-ink-soft">
                  <li className="flex gap-2.5"><Num n={1} /> Click a CA or Exam cell and type the mark.</li>
                  <li className="flex gap-2.5"><Num n={2} /> Press <Kbd>Enter</Kbd> to move to the next student.</li>
                  <li className="flex gap-2.5"><Num n={3} /> Totals and grades fill in by themselves.</li>
                  <li className="flex gap-2.5"><Num n={4} /> Your work saves automatically after every change.</li>
                </ol>
                <div className="mt-4 flex gap-2.5 rounded-lg bg-sunken p-3 text-[13px] text-ink-soft">
                  <ClipboardPaste className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>
                    <span className="font-medium text-ink">Copying from Excel?</span> Select a column of marks in Excel, copy it, click the first cell here and paste. We'll show you what changes before anything is replaced.
                  </span>
                </div>
              </Panel>

              <Panel className="p-5">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Info className="h-4 w-4 text-muted" /> Grading scale
                </h2>
                <div className="mt-3 grid grid-cols-4 gap-1.5 text-center text-xs">
                  {GRADE_SCALE.map((b) => (
                    <div key={b.grade} className="rounded-md bg-sunken px-1 py-1.5">
                      <p className={`font-semibold ${b.grade === 'F' ? 'text-danger' : 'text-ink'}`}>{b.grade}</p>
                      <p className="text-muted tabular">{b.min}–{b.max}</p>
                    </div>
                  ))}
                </div>
              </Panel>

              <p className="flex items-center gap-2 px-1 text-[13px] text-muted">
                <Keyboard className="h-4 w-4" /> Arrow keys move between cells.
              </p>
            </aside>
          )}
        </div>
      </div>

      {/* Paste confirmation — never silently replace marks */}
      <Dialog
        open={!!paste}
        onClose={() => setPaste(null)}
        title={`Paste ${paste?.changes.length ?? 0} ${paste?.col === 'ca' ? 'CA' : 'exam'} marks?`}
        description={`Starting at S/N ${paste?.startRow}. Please check the changes below before continuing.`}
        footer={
          <>
            <Button onClick={() => setPaste(null)}>Cancel</Button>
            {overwrites.length > 0 && <Button onClick={() => applyPaste(true)}>Only Fill Empty Cells</Button>}
            <Button variant="primary" onClick={() => applyPaste(false)}>
              {overwrites.length ? `Paste and Replace ${overwrites.length}` : 'Paste Marks'}
            </Button>
          </>
        }
      >
        {overwrites.length > 0 && (
          <div className="mb-4 flex gap-2.5 rounded-lg border border-warning-line bg-warning-soft p-3 text-sm text-ink-soft">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
            <span>
              <span className="font-medium text-ink">{overwrites.length} students already have a mark</span> that would be replaced. Choose "Only Fill Empty Cells" to keep them.
            </span>
          </div>
        )}
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-[13px] text-muted">
              <th className="py-2 font-medium">Student</th>
              <th className="py-2 text-right font-medium">Current</th>
              <th className="py-2 text-right font-medium">New</th>
            </tr>
          </thead>
          <tbody>
            {paste?.changes.map((c) => {
              const replaced = c.old !== null && c.old !== c.next
              const max = paste.col === 'ca' ? CA_MAX : EXAM_MAX
              return (
                <tr key={c.sn} className="border-b border-line last:border-0">
                  <td className="py-2 text-ink">{c.name}</td>
                  <td className={`py-2 text-right tabular ${replaced ? 'text-warning line-through' : 'text-muted'}`}>{c.old ?? 'empty'}</td>
                  <td className={`py-2 text-right font-semibold tabular ${c.next > max ? 'text-danger' : 'text-ink'}`}>
                    {c.next}
                    {c.next > max && <span className="ml-1 text-xs font-normal">(over {max})</span>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Dialog>

      {/* Submit confirmation */}
      <Dialog
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        title="Submit CSN 301 for review?"
        description="The head of department will be asked to review these marks. You won't be able to edit them unless the marksheet is returned to you."
        footer={
          <>
            <Button onClick={() => setSubmitOpen(false)}>Keep Editing</Button>
            <Button variant="primary" onClick={() => { setSubmitOpen(false); onNavigate?.('results') }}>Submit for Review</Button>
          </>
        }
      >
        <ul className="flex flex-col gap-2 text-sm text-ink-soft">
          <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> {rows.length} of {rows.length} students have complete marks</li>
          <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> No marks outside the allowed range</li>
          <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> Saved at {savedAt}</li>
        </ul>
      </Dialog>

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-lg bg-ink px-4 py-3 text-sm text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-success-line" />
          {toast}
          {history.length > 0 && (
            <button onClick={undo} className="font-medium text-primary-line underline">Undo</button>
          )}
        </div>
      )}
    </AppShell>
  )
}

export const args = {
  state: 'default',
  filter: 'all',
  showGuide: true,
}

export const argTypes = {
  state: { control: 'select', options: ['default', 'saving', 'paste-confirm', 'not-started'] },
  filter: { control: 'radio', options: ['all', 'missing', 'attention'] },
  showGuide: { control: 'boolean' },
}

type PendingPaste = { col: 'ca' | 'exam'; startRow: number; changes: { sn: number; id: string; name: string; old: number | null; next: number }[] }

const SAMPLE_PASTE: PendingPaste = {
  col: 'exam',
  startRow: 4,
  changes: [
    { sn: 4, id: 'CT22A0107', name: 'Bate Lorraine Enow', old: null, next: 48 },
    { sn: 5, id: 'CT22A0109', name: 'Che Godwill Fru', old: 22, next: 26 },
    { sn: 6, id: 'CT22A0110', name: 'Dinga Rita Shu', old: 62, next: 62 },
    { sn: 7, id: 'CT22A0111', name: 'Ebai Marcel Arrey', old: 44, next: 47 },
    { sn: 8, id: 'CT22A0112', name: 'Ebob Gwendoline Ako', old: 47, next: 47 },
    { sn: 9, id: 'CT22A0114', name: 'Egbe Joseph Takang', old: 49, next: 49 },
    { sn: 10, id: 'CT22A0115', name: 'Enow Blessing Ayuk', old: null, next: 41 },
  ],
}

function checkRow(r: MarkRow): { kind: 'complete' | 'missing' | 'invalid'; label: string; tone: Tone } {
  if ((r.ca !== null && (r.ca < 0 || r.ca > CA_MAX)) || (r.exam !== null && (r.exam < 0 || r.exam > EXAM_MAX)))
    return { kind: 'invalid', label: r.ca !== null && r.ca > CA_MAX ? `CA above ${CA_MAX}` : `Exam above ${EXAM_MAX}`, tone: 'danger' }
  if (r.ca === null && r.exam === null) return { kind: 'missing', label: 'No marks yet', tone: 'warning' }
  if (r.ca === null) return { kind: 'missing', label: 'Missing CA', tone: 'warning' }
  if (r.exam === null) return { kind: 'missing', label: 'Missing exam', tone: 'warning' }
  return { kind: 'complete', label: 'Complete', tone: 'success' }
}

function Item({ k, v, wide }: { k: string; v: string; wide?: boolean }) {
  return (
    <div className={wide ? 'col-span-2' : ''}>
      <dt className="text-[13px] text-muted">{k}</dt>
      <dd className="font-medium text-ink">{v}</dd>
    </div>
  )
}

function Num({ n }: { n: number }) {
  return <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[11px] font-semibold text-primary">{n}</span>
}

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="rounded border border-line-strong bg-sunken px-1.5 py-0.5 font-sans text-xs text-ink">{children}</kbd>
}
