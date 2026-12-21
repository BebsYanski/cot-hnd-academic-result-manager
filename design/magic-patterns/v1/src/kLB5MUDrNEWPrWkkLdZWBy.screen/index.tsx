import React, { useState } from 'react'
import {
  Upload,
  Users,
  PencilLine,
  BookOpen,
  Download,
  FileSpreadsheet,
  Check,
  ArrowRight,
  ArrowLeft,
  AlertTriangle,
  XCircle,
  Copy,
  CheckCircle2,
  Undo2,
} from 'lucide-react'

import { Shell, NavKey } from '../shared/arm/Shell'
import { Button, Badge, Tip, Modal } from '../shared/arm/ui'

type Props = Partial<typeof args> & { onNavigate?: (k: NavKey) => void }

export default function ExcelImport(props: Props) {
  const { step: initialStep, tab: initialTab, onNavigate } = { ...args, ...props }
  const [tab, setTab] = useState(initialTab)
  const [step, setStep] = useState(initialStep)
  const [kind, setKind] = useState('students')
  const [fileChosen, setFileChosen] = useState(initialStep > 0)
  const [dupChoice, setDupChoice] = useState<Record<string, 'skip' | 'update'>>({ 'CT23A0118': 'skip', 'CT23A0142': 'skip' })
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <Shell active="import" onNavigate={onNavigate}>
      <div className="mx-auto max-w-[1180px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">Import & Export</h1>
            <p className="mt-1 text-[15px] text-muted">Bring your existing Excel workbooks in, or take marksheets and results out.</p>
          </div>
          <div className="inline-flex rounded-lg border border-line-strong bg-surface p-1" role="tablist">
            {(['import', 'export'] as const).map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`h-8 rounded-md px-4 text-sm font-semibold capitalize transition-colors ${tab === t ? 'bg-navy text-white' : 'text-muted hover:text-ink'}`}>
                {t === 'import' ? 'Import from Excel' : 'Export to Excel'}
              </button>
            ))}
          </div>
        </div>

        {tab === 'export' ? (
          <ExportPanel />
        ) : (
          <>
            {/* Stepper */}
            <ol className="mt-6 flex items-center gap-2 overflow-x-auto rounded-xl border border-line bg-surface px-4 py-3">
              {STEPS.map((s, i) => (
                <li key={s} className="flex shrink-0 items-center gap-2">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${i < step ? 'bg-success text-white' : i === step ? 'bg-primary text-white' : 'bg-canvas text-subtle'}`}>
                    {i < step ? <Check size={14} strokeWidth={3} /> : i + 1}
                  </span>
                  <span className={`text-sm whitespace-nowrap ${i === step ? 'font-semibold text-ink' : 'text-muted'}`}>{s}</span>
                  {i < STEPS.length - 1 && <span className="mx-2 h-px w-6 bg-line-strong lg:w-10" />}
                </li>
              ))}
            </ol>

            <section className="mt-5 rounded-xl border border-line bg-surface">
              {step === 0 && (
                <div className="p-5 sm:p-7">
                  <h2 className="text-lg font-semibold">What are you importing?</h2>
                  <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                    {KINDS.map((k) => {
                      const Icon = k.icon
                      const on = kind === k.id
                      return (
                        <button key={k.id} onClick={() => setKind(k.id)} aria-pressed={on} className={`flex flex-col rounded-xl border-2 p-4 text-left transition-colors ${on ? 'border-primary bg-primary-soft' : 'border-line hover:border-line-strong'}`}>
                          <Icon size={22} className={on ? 'text-primary' : 'text-muted'} />
                          <span className="mt-3 font-semibold">{k.label}</span>
                          <span className="mt-1 text-sm text-muted">{k.desc}</span>
                        </button>
                      )
                    })}
                  </div>

                  <h2 className="mt-8 text-lg font-semibold">Choose the Excel file</h2>
                  {fileChosen ? (
                    <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl border border-success/30 bg-success-soft p-4">
                      <FileSpreadsheet size={28} className="text-success" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold">CSN_L200_Students_2024-2025.xlsx</div>
                        <div className="text-sm text-muted">Sheet “Level 200” · 52 rows · 38 KB</div>
                      </div>
                      <Button variant="secondary" size="sm" onClick={() => setFileChosen(false)}>Choose a different file</Button>
                    </div>
                  ) : (
                    <button onClick={() => setFileChosen(true)} className="mt-4 flex w-full flex-col items-center rounded-xl border-2 border-dashed border-line-strong px-6 py-10 text-center transition-colors hover:border-primary hover:bg-primary-soft/40">
                      <Upload size={28} className="text-primary" />
                      <span className="mt-3 font-semibold">Drag your Excel file here, or click to browse</span>
                      <span className="mt-1 text-sm text-muted">.xlsx, .xls or .csv · Your original file is never changed</span>
                    </button>
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted">
                    Not sure how to lay out your file?
                    <button className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"><Download size={14} /> Download the standard template</button>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="p-5 sm:p-7">
                  <h2 className="text-lg font-semibold">Preview of your spreadsheet</h2>
                  <p className="mt-1 text-sm text-muted">These are the first rows of the sheet “Level 200”. Check this looks like the right file.</p>
                  <div className="mt-4 overflow-x-auto rounded-lg border border-line">
                    <table className="w-full min-w-[720px] border-collapse font-mono text-[13px]">
                      <thead>
                        <tr className="bg-canvas text-muted">
                          <th className="w-10 border border-line px-2 py-1.5 text-center font-normal"> </th>
                          {['A', 'B', 'C', 'D', 'E', 'F'].map((c) => <th key={c} className="border border-line px-2 py-1.5 font-normal">{c}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {PREVIEW.map((r, i) => (
                          <tr key={i} className={i === 0 ? 'bg-primary-soft/60 font-semibold' : ''}>
                            <td className="border border-line bg-canvas px-2 py-1.5 text-center text-muted">{i + 1}</td>
                            {r.map((c, j) => <td key={j} className="border border-line px-2 py-1.5 whitespace-nowrap">{c}</td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <label className="mt-4 flex items-center gap-2 text-sm">
                    <input type="checkbox" defaultChecked className="h-4 w-4 accent-[var(--color-primary)]" /> Row 1 contains column headings
                  </label>
                </div>
              )}

              {step === 2 && (
                <div className="p-5 sm:p-7">
                  <h2 className="text-lg font-semibold">Match your columns</h2>
                  <p className="mt-1 text-sm text-muted">We matched most columns automatically. Check each one and change it if it is wrong.</p>
                  <div className="mt-5 divide-y divide-line rounded-lg border border-line">
                    {MAPPING.map((m) => (
                      <div key={m.col} className="grid grid-cols-1 items-center gap-2 px-4 py-3 sm:grid-cols-[1fr_auto_1fr_auto] sm:gap-4">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold">{m.col}</div>
                          <div className="truncate text-xs text-muted">e.g. {m.sample}</div>
                        </div>
                        <ArrowRight size={16} className="hidden text-subtle sm:block" />
                        <select defaultValue={m.field} className="h-9 w-full rounded-lg border border-line-strong bg-surface px-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20">
                          {FIELDS.map((f) => <option key={f}>{f}</option>)}
                        </select>
                        <div className="sm:w-28">{m.field === 'Do not import' ? <Badge tone="neutral">Skipped</Badge> : m.auto ? <Badge tone="success">Matched</Badge> : <Badge tone="warning">Please check</Badge>}</div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4"><Tip>Student number and full name are required. Each student is identified by their student number, never by name alone.</Tip></div>
                </div>
              )}

              {step === 3 && (
                <div className="p-5 sm:p-7">
                  <h2 className="text-lg font-semibold">Check the problems we found</h2>
                  <p className="mt-1 text-sm text-muted">Nothing is thrown away. Rows with problems are listed here so you can decide what to do.</p>
                  <Summary />
                  <h3 className="mt-7 text-sm font-semibold">Possible duplicates · already in this session</h3>
                  <div className="mt-2 divide-y divide-line rounded-lg border border-warning-strong/30">
                    {DUPES.map((d) => (
                      <div key={d.id} className="flex flex-col gap-3 px-4 py-3 md:flex-row md:items-center">
                        <Copy size={18} className="hidden shrink-0 text-warning-strong md:block" />
                        <div className="min-w-0 flex-1 text-sm">
                          <div className="font-semibold">Row {d.row}: <span className="font-mono">{d.id}</span> · {d.name}</div>
                          <div className="text-muted">{d.reason}</div>
                        </div>
                        <div className="inline-flex shrink-0 rounded-lg border border-line-strong p-0.5 text-sm">
                          {(['skip', 'update'] as const).map((c) => (
                            <button key={c} onClick={() => setDupChoice({ ...dupChoice, [d.id]: c })} className={`rounded-md px-3 py-1 font-semibold transition-colors ${dupChoice[d.id] === c ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>
                              {c === 'skip' ? 'Keep existing' : 'Update details'}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <h3 className="mt-6 text-sm font-semibold">Rows that need attention</h3>
                  <div className="mt-2 divide-y divide-line rounded-lg border border-line">
                    {PROBLEMS.map((p) => (
                      <div key={p.row} className="flex items-start gap-3 px-4 py-3 text-sm">
                        {p.tone === 'danger' ? <XCircle size={18} className="mt-0.5 shrink-0 text-danger" /> : <AlertTriangle size={18} className="mt-0.5 shrink-0 text-warning-strong" />}
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold">Row {p.row} · {p.name}</div>
                          <div className="text-muted">{p.issue}</div>
                        </div>
                        <span className="shrink-0 text-xs text-muted">{p.outcome}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="flex flex-col items-center px-6 py-14 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success"><CheckCircle2 size={30} /></span>
                  <h2 className="mt-4 text-xl font-semibold">46 students imported into CSN Level 200</h2>
                  <p className="mt-1 max-w-lg text-[15px] text-muted">2 duplicates were kept as they were. 4 rows were set aside in “Needs attention” on the Students page so you can finish them later.</p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2">
                    <Button onClick={() => onNavigate?.('students')}>View Imported Students</Button>
                    <Button variant="secondary" icon={<Undo2 size={16} />}>Undo This Import</Button>
                  </div>
                  <p className="mt-3 text-xs text-muted">You can undo this import for the next 7 days.</p>
                </div>
              )}

              {step < 4 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-canvas/60 px-5 py-4 sm:px-7">
                  <Button variant="secondary" icon={<ArrowLeft size={16} />} onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>Back</Button>
                  {step < 3 ? (
                    <Button onClick={() => setStep(step + 1)} disabled={!fileChosen}>
                      {step === 0 ? 'Preview Spreadsheet' : step === 1 ? 'Match Columns' : 'Check for Problems'} <ArrowRight size={16} />
                    </Button>
                  ) : (
                    <Button variant="success" onClick={() => setConfirmOpen(true)}>Import 46 Students</Button>
                  )}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Import 46 students?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>Go back</Button>
            <Button variant="success" onClick={() => { setConfirmOpen(false); setStep(4) }}>Yes, import 46 students</Button>
          </>
        }
      >
        <ul className="space-y-2 text-[15px]">
          <li className="flex gap-2"><Check size={18} className="mt-0.5 text-success" /> 46 new students will be added to CSN Level 200, 2024/2025.</li>
          <li className="flex gap-2"><Check size={18} className="mt-0.5 text-success" /> 2 existing students will be left unchanged.</li>
          <li className="flex gap-2"><AlertTriangle size={18} className="mt-0.5 text-warning-strong" /> 4 rows with problems will be saved separately for you to finish.</li>
        </ul>
        <p className="mt-4 text-sm text-muted">No existing marks or results are affected.</p>
      </Modal>
    </Shell>
  )
}

export const args = {
  step: 3,
  tab: 'import',
}

export const argTypes = {
  step: { control: 'select', options: [0, 1, 2, 3, 4] },
  tab: { control: 'radio', options: ['import', 'export'] },
}

function Summary() {
  return (
    <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-5">
      {[
        ['Records detected', 52, 'text-ink'],
        ['Ready to import', 46, 'text-success'],
        ['Need attention', 3, 'text-warning'],
        ['Possible duplicates', 2, 'text-warning'],
        ['Invalid', 1, 'text-danger'],
      ].map(([k, v, c]) => (
        <div key={k as string} className="bg-surface px-4 py-3">
          <dt className="text-xs font-semibold text-muted">{k}</dt>
          <dd className={`tabular mt-0.5 text-2xl font-semibold ${c}`}>{v}</dd>
        </div>
      ))}
    </dl>
  )
}

function ExportPanel() {
  return (
    <section className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface">
      {[
        ['Course marksheet', 'One course, with CA, exam, total and grade for each student.', 'CSN201 · Data Structures and Algorithms'],
        ['Departmental results', 'All courses for one department and level, in the familiar broadsheet layout.', 'CSN · Level 200 · First Semester'],
        ['Student list', 'Names, numbers and contact details for a department.', 'All departments'],
        ['Course list', 'Codes, titles, credits and lecturers for the session.', '2024/2025 · First Semester'],
      ].map(([t, d, scope]) => (
        <div key={t} className="flex flex-col gap-3 px-5 py-4 md:flex-row md:items-center">
          <FileSpreadsheet size={22} className="hidden shrink-0 text-success md:block" />
          <div className="min-w-0 flex-1">
            <div className="font-semibold">{t}</div>
            <div className="text-sm text-muted">{d}</div>
          </div>
          <span className="text-sm text-muted md:w-64">{scope}</span>
          <Button variant="secondary" size="sm" icon={<Download size={15} />}>Export to Excel</Button>
        </div>
      ))}
    </section>
  )
}

const STEPS = ['Choose file', 'Preview', 'Match columns', 'Check problems', 'Done']

const KINDS = [
  { id: 'students', label: 'Students', desc: 'A list of students with their numbers, department and level.', icon: Users },
  { id: 'marks', label: 'Course marks', desc: 'CA and exam marks for one course, like a lecturer’s marksheet.', icon: PencilLine },
  { id: 'courses', label: 'Courses', desc: 'Course codes, titles, credits and lecturers.', icon: BookOpen },
]

const PREVIEW = [
  ['Matric No', 'Name of Student', 'Speciality', 'Level', 'Phone', 'Email'],
  ['CT23A0104', 'Abang Clarisse Mbi', 'CSN', '200', '677412018', 'c.abang@students.ubuea.cm'],
  ['CT23A0107', 'Achu Brandon Ngwa', 'CSN', '200', '670128803', 'b.achu@students.ubuea.cm'],
  ['CT23A0112', 'Akwo Desmond Tita', 'CSN', '200', '681330792', ''],
  ['CT23A0118', 'Bate Lorraine Enow', 'CSN', '200', '699056140', 'l.bate@students.ubuea.cm'],
  ['', 'Che Valentine Fru', 'CSN', '200', '650773109', ''],
  ['CT23A0126', 'Ebai Mirabel Ako', 'CNS', '2OO', '674182265', 'm.ebai@students'],
]

const FIELDS = ['Student number', 'Full name', 'Department', 'Level', 'Phone number', 'Email address', 'Do not import']

const MAPPING = [
  { col: 'Matric No', sample: 'CT23A0104', field: 'Student number', auto: true },
  { col: 'Name of Student', sample: 'Abang Clarisse Mbi', field: 'Full name', auto: true },
  { col: 'Speciality', sample: 'CSN', field: 'Department', auto: false },
  { col: 'Level', sample: '200', field: 'Level', auto: true },
  { col: 'Phone', sample: '677412018', field: 'Phone number', auto: true },
  { col: 'Email', sample: 'c.abang@students.ubuea.cm', field: 'Email address', auto: true },
]

const DUPES = [
  { row: 5, id: 'CT23A0118', name: 'Bate Lorraine Enow', reason: 'This student number already exists with the same name.' },
  { row: 13, id: 'CT23A0142', name: 'Mbah Gilbert Tanjong', reason: 'Same student number, but the phone number is different.' },
]

const PROBLEMS = [
  { row: 6, name: 'Che Valentine Fru', issue: 'Student number is empty.', tone: 'danger', outcome: 'Set aside' },
  { row: 7, name: 'Ebai Mirabel Ako', issue: 'Department “CNS” is not recognised — did you mean CSN? Level “2OO” contains a letter O.', tone: 'warning', outcome: 'Set aside' },
  { row: 22, name: 'Ewane Junior Mesumbe', issue: 'Email address “j.ewane@students” is incomplete.', tone: 'warning', outcome: 'Import without email' },
  { row: 41, name: 'Nji Faith Lum', issue: 'Level 500 does not exist in CSN.', tone: 'warning', outcome: 'Set aside' },
]
