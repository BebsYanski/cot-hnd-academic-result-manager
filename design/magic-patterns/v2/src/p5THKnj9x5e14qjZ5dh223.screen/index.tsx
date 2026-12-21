import React, { useEffect, useState } from 'react'
import {
  Check,
  UploadCloud,
  FileSpreadsheet,
  Download,
  Users,
  PenLine,
  BookOpen,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  CircleAlert,
  Copy,
  Undo2,
  FileX,
} from 'lucide-react'
import { AppShell, type NavKey } from '../shared/arm/AppShell'
import { Button, Badge, SelectField, Panel, Hint } from '../shared/arm/ui'
import { Dialog } from '../shared/arm/Dialog'

type Props = Partial<typeof args> & { onNavigate?: (key: NavKey) => void }

export default function ExcelImport(props: Props) {
  const { step: initialStep, onNavigate } = { ...args, ...props }
  const [step, setStep] = useState(initialStep)
  const [kind, setKind] = useState('students')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [decisions, setDecisions] = useState<Record<number, string>>({})
  useEffect(() => setStep(initialStep), [initialStep])

  const idx = STEPS.findIndex((s) => s.key === step)
  const stepIdx = step === 'error' ? 0 : step === 'done' ? STEPS.length : idx

  return (
    <AppShell active="import" onNavigate={onNavigate}>
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 p-4 md:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Import & Export</h1>
            <p className="mt-1 text-[15px] text-muted">Bring students or marks in from Excel, step by step. Nothing is saved until you confirm.</p>
          </div>
        </div>

        {/* Stepper */}
        <ol className="flex flex-wrap gap-x-2 gap-y-3" aria-label="Import steps">
          {STEPS.map((s, i) => {
            const done = i < stepIdx
            const current = i === stepIdx
            return (
              <li key={s.key} className="flex items-center gap-2">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                    done ? 'bg-success text-white' : current ? 'bg-primary text-white' : 'border border-line-strong bg-surface text-muted'
                  }`}
                >
                  {done ? <Check className="h-4 w-4" /> : i + 1}
                </span>
                <span className={`whitespace-nowrap text-sm ${current ? 'font-semibold text-ink' : done ? 'text-ink-soft' : 'text-muted'}`}>{s.label}</span>
                {i < STEPS.length - 1 && <span className="mx-1 hidden h-px w-8 bg-line-strong sm:block" aria-hidden />}
              </li>
            )
          })}
        </ol>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <Panel className="flex min-w-0 flex-col">
            <div className="flex-1 p-5 md:p-7">
              {step === 'choose' && <ChooseStep onPick={() => setStep('type')} />}
              {step === 'error' && <ErrorStep onRetry={() => setStep('choose')} />}
              {step === 'type' && <TypeStep kind={kind} setKind={setKind} />}
              {step === 'map' && <MapStep />}
              {step === 'review' && <ReviewStep decisions={decisions} setDecisions={setDecisions} />}
              {step === 'done' && <DoneStep onNavigate={onNavigate} />}
            </div>
            {['type', 'map', 'review'].includes(step) && (
              <div className="flex items-center justify-between gap-3 border-t border-line bg-sunken px-5 py-4 md:px-7">
                <Button icon={<ArrowLeft className="h-4 w-4" />} onClick={() => setStep(STEPS[idx - 1].key)}>
                  Back
                </Button>
                {step === 'review' ? (
                  <Button variant="primary" icon={<Check className="h-4 w-4" />} onClick={() => setConfirmOpen(true)}>
                    Import 44 Students
                  </Button>
                ) : (
                  <Button variant="primary" onClick={() => setStep(STEPS[idx + 1].key)}>
                    Continue <ArrowRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            )}
          </Panel>

          {/* Export + templates */}
          <aside className="flex flex-col gap-4">
            <Panel className="p-5">
              <h2 className="text-sm font-semibold">Standard templates</h2>
              <p className="mt-1 text-[13px] text-muted">Use these to prepare files that import without problems.</p>
              <div className="mt-3 flex flex-col gap-2">
                {['Student list template', 'Course marksheet template', 'Course list template'].map((t) => (
                  <button key={t} className="flex items-center gap-2.5 rounded-lg border border-line px-3 py-2.5 text-left text-sm hover:bg-sunken">
                    <FileSpreadsheet className="h-4 w-4 shrink-0 text-success" />
                    <span className="min-w-0 flex-1">{t}</span>
                    <Download className="h-4 w-4 text-muted" />
                  </button>
                ))}
              </div>
            </Panel>
            <Panel className="p-5">
              <h2 className="text-sm font-semibold">Export to Excel</h2>
              <div className="mt-3 flex flex-col gap-2">
                {['Marksheet for one course', 'Departmental results', 'Full student list'].map((t) => (
                  <Button key={t} size="sm" className="justify-start" icon={<Download className="h-4 w-4" />}>{t}</Button>
                ))}
              </div>
            </Panel>
          </aside>
        </div>
      </div>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Import 44 students into CSN Level 300?"
        description="They will be added to the 2024/2025 First Semester. No existing student records will be changed."
        footer={
          <>
            <Button onClick={() => setConfirmOpen(false)}>Go Back</Button>
            <Button variant="primary" onClick={() => { setConfirmOpen(false); setStep('done') }}>Yes, Import Students</Button>
          </>
        }
      >
        <ul className="flex flex-col gap-2 text-sm text-ink-soft">
          <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-success" /> 44 new students will be added</li>
          <li className="flex gap-2"><AlertTriangle className="h-4 w-4 shrink-0 text-warning" /> 8 rows will be set aside, not deleted. You can download them afterwards.</li>
          <li className="flex gap-2"><Undo2 className="h-4 w-4 shrink-0 text-muted" /> You can undo this import for 7 days.</li>
        </ul>
      </Dialog>
    </AppShell>
  )
}

export const args = {
  step: 'review',
}

export const argTypes = {
  step: { control: 'select', options: ['choose', 'type', 'map', 'review', 'done', 'error'] },
}

const STEPS = [
  { key: 'choose', label: 'Choose file' },
  { key: 'type', label: 'What it contains' },
  { key: 'map', label: 'Match columns' },
  { key: 'review', label: 'Check problems' },
] as const

function ChooseStep({ onPick }: { onPick: () => void }) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-lg font-semibold">Choose an Excel file</h2>
        <p className="mt-1 text-sm text-muted">Files ending in .xlsx, .xls or .csv. Your original file is never changed.</p>
      </div>
      <button
        onClick={onPick}
        className="flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-primary-line bg-primary-soft/50 px-6 py-14 text-center transition-colors duration-150 hover:bg-primary-soft"
      >
        <UploadCloud className="h-10 w-10 text-primary" />
        <span className="text-base font-semibold text-ink">Drag your file here</span>
        <span className="text-sm text-muted">or</span>
        <span className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white">Choose Excel File</span>
      </button>
      <div>
        <h3 className="text-sm font-medium text-ink-soft">Recently used files</h3>
        <ul className="mt-2 divide-y divide-line rounded-lg border border-line">
          {[
            ['CSN_L300_Students_2024-25.xlsx', 'Opened Mon 10 Feb'],
            ['EPS 301 Marks Final.xlsx', 'Opened Fri 7 Feb'],
          ].map(([f, w]) => (
            <li key={f}>
              <button onClick={onPick} className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm hover:bg-sunken">
                <FileSpreadsheet className="h-4 w-4 text-success" />
                <span className="min-w-0 flex-1 truncate font-medium">{f}</span>
                <span className="text-[13px] text-muted">{w}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function ErrorStep({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 py-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-danger-soft">
        <FileX className="h-7 w-7 text-danger" />
      </span>
      <div>
        <h2 className="text-lg font-semibold">We couldn't read "Results_backup.xlsx"</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted">
          The file is protected with a password. Open it in Excel, remove the password (File › Info › Protect Workbook), save it, then try again.
        </p>
      </div>
      <div className="flex gap-2">
        <Button variant="primary" onClick={onRetry}>Choose Another File</Button>
        <Button>Download Template</Button>
      </div>
    </div>
  )
}

function TypeStep({ kind, setKind }: { kind: string; setKind: (k: string) => void }) {
  const kinds = [
    { k: 'students', icon: Users, title: 'A list of students', body: 'Student numbers, names, department and level.' },
    { k: 'marks', icon: PenLine, title: "One course's marks", body: 'CA and exam marks for students in a course.' },
    { k: 'courses', icon: BookOpen, title: 'A list of courses', body: 'Course codes, titles, credits and lecturers.' },
  ]
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3 rounded-lg bg-sunken px-4 py-3">
        <FileSpreadsheet className="h-5 w-5 text-success" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">CSN_L300_Students_2024-25.xlsx</p>
          <p className="text-[13px] text-muted">1 sheet · 53 rows · 4 columns</p>
        </div>
      </div>
      <fieldset>
        <legend className="text-lg font-semibold">What is in this file?</legend>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {kinds.map((o) => {
            const Icon = o.icon
            const on = kind === o.k
            return (
              <label
                key={o.k}
                className={`flex cursor-pointer flex-col gap-2 rounded-xl border p-4 transition-colors duration-150 ${on ? 'border-primary bg-primary-soft ring-1 ring-primary' : 'border-line hover:border-line-strong'}`}
              >
                <input type="radio" name="kind" className="sr-only" checked={on} onChange={() => setKind(o.k)} />
                <Icon className={`h-5 w-5 ${on ? 'text-primary' : 'text-muted'}`} />
                <span className="text-sm font-semibold">{o.title}</span>
                <span className="text-[13px] text-muted">{o.body}</span>
              </label>
            )
          })}
        </div>
      </fieldset>
      <div>
        <h3 className="text-sm font-semibold">Where should they go?</h3>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <SelectField label="Academic session" value="2024/2025 · First Semester" options={['2024/2025 · First Semester']} />
          <SelectField label="Department" value="CSN – Computer Science and Network" options={['CSN – Computer Science and Network']} />
          <SelectField label="Level" value="Level 300" options={['Level 200', 'Level 300', 'Level 400']} />
        </div>
      </div>
    </div>
  )
}

function MapStep() {
  const fields = [
    { field: 'Student number', required: true, col: 'MATRIC NO', ok: true },
    { field: 'Full name', required: true, col: 'NAMES', ok: true },
    { field: 'Department', required: true, col: 'SPECIALITY', ok: true },
    { field: 'Level', required: true, col: 'LEVEL', ok: true },
    { field: 'Email address', required: false, col: '(Not in this file)', ok: false },
  ]
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-lg font-semibold">Match your columns</h2>
        <p className="mt-1 text-sm text-muted">We matched these automatically. Check that each one is right.</p>
      </div>
      <div className="overflow-hidden rounded-lg border border-line">
        <table className="w-full text-sm">
          <thead className="bg-sunken text-left text-[13px] text-ink-soft">
            <tr>
              <th className="px-4 py-2.5 font-medium">In the app</th>
              <th className="px-4 py-2.5 font-medium">Column in your file</th>
              <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Example from row 2</th>
            </tr>
          </thead>
          <tbody>
            {fields.map((f, i) => (
              <tr key={f.field} className="border-t border-line">
                <td className="px-4 py-2.5">
                  <span className="font-medium">{f.field}</span>
                  {!f.required && <span className="ml-1.5 text-[13px] text-muted">optional</span>}
                </td>
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    {f.ok ? <CheckCircle2 className="h-4 w-4 shrink-0 text-success" /> : <span className="h-4 w-4 shrink-0" />}
                    <select defaultValue={f.col} className="h-9 w-full max-w-[220px] rounded-md border border-line-strong bg-surface px-2 text-sm">
                      {['MATRIC NO', 'NAMES', 'SPECIALITY', 'LEVEL', '(Not in this file)'].map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </div>
                </td>
                <td className="hidden px-4 py-2.5 text-muted tabular sm:table-cell">{['CT22A0201', 'Asaah Joel Ngu', 'CSN', '300', '—'][i]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div>
        <h3 className="text-sm font-semibold">Preview of your file</h3>
        <div className="mt-2 overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[520px] text-[13px] tabular">
            <thead>
              <tr className="bg-[#eef6f0] text-left text-ink-soft">
                <th className="w-10 border-r border-line px-2 py-1.5 text-center font-normal text-muted"></th>
                {['A · MATRIC NO', 'B · NAMES', 'C · SPECIALITY', 'D · LEVEL'].map((h) => (
                  <th key={h} className="border-r border-line px-3 py-1.5 font-semibold last:border-0">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PREVIEW.map((r, i) => (
                <tr key={i} className="border-t border-line">
                  <td className="border-r border-line bg-sunken px-2 py-1.5 text-center text-muted">{i + 2}</td>
                  {r.map((c, j) => (
                    <td key={j} className="border-r border-line px-3 py-1.5 last:border-0">{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function ReviewStep({ decisions, setDecisions }: { decisions: Record<number, string>; setDecisions: (d: Record<number, string>) => void }) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-lg font-semibold">Check the problems we found</h2>
        <p className="mt-1 text-sm text-muted">Rows with problems are set aside, never thrown away. Decide what to do with each one.</p>
      </div>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-5">
        {[
          { l: 'Records found', v: 52, c: 'text-ink' },
          { l: 'Ready to import', v: 44, c: 'text-success' },
          { l: 'Need attention', v: 8, c: 'text-warning' },
          { l: 'Possible duplicates', v: 3, c: 'text-warning' },
          { l: 'Invalid', v: 5, c: 'text-danger' },
        ].map((s) => (
          <div key={s.l} className="bg-surface px-4 py-3.5">
            <p className="text-[13px] text-muted">{s.l}</p>
            <p className={`text-2xl font-semibold tabular ${s.c}`}>{s.v}</p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-sunken text-left text-[13px] text-ink-soft">
            <tr>
              <th className="px-4 py-2.5 font-medium">Row</th>
              <th className="px-3 py-2.5 font-medium">Student</th>
              <th className="px-3 py-2.5 font-medium">Problem</th>
              <th className="px-4 py-2.5 font-medium">What to do</th>
            </tr>
          </thead>
          <tbody>
            {PROBLEMS.map((p) => (
              <tr key={p.row} className="border-t border-line align-top">
                <td className="px-4 py-3 text-muted tabular">{p.row}</td>
                <td className="px-3 py-3">
                  <p className="font-medium tabular">{p.id || <span className="text-danger">blank</span>}</p>
                  <p className="text-[13px] text-muted">{p.name}</p>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-start gap-2">
                    {p.kind === 'duplicate' ? <Copy className="mt-0.5 h-4 w-4 shrink-0 text-warning" /> : <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-danger" />}
                    <span className="text-ink-soft">{p.problem}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={decisions[p.row] ?? p.options[0]}
                    onChange={(e) => setDecisions({ ...decisions, [p.row]: e.target.value })}
                    className="h-9 w-full min-w-[170px] rounded-md border border-line-strong bg-surface px-2 text-sm"
                  >
                    {p.options.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Hint>Set-aside rows are saved to a separate Excel file so you can correct them and import them later.</Hint>
    </div>
  )
}

function DoneStep({ onNavigate }: { onNavigate?: (k: NavKey) => void }) {
  return (
    <div className="flex flex-col items-center gap-4 py-8 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success-soft">
        <CheckCircle2 className="h-8 w-8 text-success" />
      </span>
      <div>
        <h2 className="text-xl font-semibold">44 students imported</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted">They're now in CSN Level 300 for 2024/2025. 8 rows were set aside for you to check.</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="primary" icon={<Users className="h-4 w-4" />} onClick={() => onNavigate?.('students')}>View Students</Button>
        <Button icon={<Download className="h-4 w-4" />}>Download 8 Set-aside Rows</Button>
        <Button variant="ghost" icon={<Undo2 className="h-4 w-4" />}>Undo This Import</Button>
      </div>
      <Badge tone="success">Saved and backed up at 10:51</Badge>
    </div>
  )
}

const PREVIEW = [
  ['CT22A0201', 'Asaah Joel Ngu', 'CSN', '300'],
  ['CT22A0202', 'Atanga Rose Mih', 'CSN', '300'],
  ['CT22A0204', 'Bessong Victor Agbor', 'CSN', '300'],
  ['CT22A0101', 'Achu Brenda Mbi', 'CSN', '300'],
]

const PROBLEMS = [
  { row: 5, id: 'CT22A0101', name: 'Achu Brenda Mbi', kind: 'duplicate', problem: 'This student number already exists with the same name.', options: ['Keep existing record', 'Skip this row'] },
  { row: 18, id: 'CT22A0109', name: 'Che Godwill F.', kind: 'duplicate', problem: 'Student number already belongs to Chia Precious Ndum (EPS).', options: ['Set aside to check', 'Skip this row'] },
  { row: 23, id: 'CT22A0231', name: 'Mbah Ivan Tamfu', kind: 'duplicate', problem: 'Same name as CT22A0118 in TEL. Could be the same person.', options: ['Import as new student', 'Set aside to check'] },
  { row: 31, id: '', name: 'Nkongho Eric Tabe', kind: 'invalid', problem: 'Student number is empty.', options: ['Set aside to fix', 'Skip this row'] },
  { row: 40, id: 'CT22A02O7', name: 'Ewane Grace Mbong', kind: 'invalid', problem: 'Student number contains the letter "O" instead of zero.', options: ['Correct to CT22A0207', 'Set aside to fix'] },
]
