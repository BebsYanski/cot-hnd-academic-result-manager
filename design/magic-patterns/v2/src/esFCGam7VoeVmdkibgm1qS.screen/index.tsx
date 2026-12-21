import React, { useEffect, useState } from 'react'
import { Check, AlertTriangle, FileText, Files, ShieldCheck, ArrowRight, Lock, Search, Send, CircleAlert } from 'lucide-react'
import { AppShell, type NavKey } from '../shared/arm/AppShell'
import { Button, Badge, SelectField, Panel, Hint } from '../shared/arm/ui'
import { Dialog } from '../shared/arm/Dialog'
import { MARKSHEET, SESSION } from '../shared/arm/data'
import { summaryFor } from '../shared/arm/results'

type Props = Partial<typeof args> & { onNavigate?: (key: NavKey) => void; onOpenTranscript?: () => void }

export default function ResultsReview(props: Props) {
  const { stage: initialStage, dialog, onNavigate, onOpenTranscript } = { ...args, ...props }
  const [stage, setStage] = useState(initialStage)
  const [selected, setSelected] = useState(1)
  const [confirm, setConfirm] = useState<null | 'approve' | 'bulk'>(dialog === 'approve' ? 'approve' : dialog === 'bulk' ? 'bulk' : null)
  const [ack, setAck] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => setStage(initialStage), [initialStage])
  useEffect(() => setConfirm(dialog === 'approve' ? 'approve' : dialog === 'bulk' ? 'bulk' : null), [dialog])

  const stageIdx = stage === 'publication' ? 4 : STAGES.findIndex((s) => s.key === stage)
  const students = MARKSHEET.map((r) => ({ ...r, s: summaryFor(r.sn) }))
  const incomplete = students.filter((x) => x.s.incomplete).length
  const blocking = stage === 'validation'
  const sel = students.find((x) => x.sn === selected)!
  const visible = students.filter((x) => !query || `${x.id} ${x.name}`.toLowerCase().includes(query.toLowerCase()))
  const approved = stageIdx >= 4

  return (
    <AppShell active="results" onNavigate={onNavigate}>
      <div className="mx-auto flex max-w-[1320px] flex-col gap-6 p-4 md:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Results & Transcripts</h1>
            <p className="mt-1 text-[15px] text-muted">Review each student's results, approve them, then produce transcripts.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:w-[640px]">
            <SelectField label="Session" value={SESSION.year} options={['2024/2025', '2023/2024']} />
            <SelectField label="Semester" value="First" options={['First', 'Second']} />
            <SelectField label="Department" value="CSN" options={['AMS', 'BOW', 'CSN', 'EPS', 'FSD', 'SWE', 'TEL']} />
            <SelectField label="Level" value="300" options={['200', '300', '400']} />
          </div>
        </div>

        {/* Approval workflow */}
        <Panel className="p-5 md:p-6">
          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-5 sm:gap-0">
            {STAGES.map((s, i) => {
              const done = i < stageIdx || (stage === 'publication' && i === 4)
              const current = i === stageIdx && !done
              return (
                <li key={s.key} className="relative flex gap-3 sm:flex-col sm:gap-2 sm:pr-4">
                  {i < STAGES.length - 1 && (
                    <span className={`absolute left-[26px] right-0 top-[13px] hidden h-px sm:block ${done ? 'bg-success' : 'bg-line'}`} aria-hidden />
                  )}
                  <span
                    className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                      done ? 'border-success bg-success text-white' : current ? 'border-primary bg-primary text-white' : 'border-line-strong bg-surface text-muted'
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" /> : i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold ${current ? 'text-primary' : done ? 'text-ink' : 'text-muted'}`}>{s.label}</p>
                    <p className="text-[13px] text-muted">{done || current ? s.who[current ? 1 : 0] : s.who[2]}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </Panel>

        {/* Status banner: draft vs approved */}
        {approved ? (
          <div className="flex flex-col gap-3 rounded-xl border border-success-line bg-success-soft px-5 py-4 sm:flex-row sm:items-center">
            <ShieldCheck className="h-6 w-6 shrink-0 text-success" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink">{stage === 'publication' ? 'Approved and published' : 'Approved — ready to publish'}</p>
              <p className="text-sm text-ink-soft">Approved by Dr. M. Tabe, Head of Department, on Fri 14 Feb 2025 at 15:20. Marks are now locked.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button icon={<Files className="h-4 w-4" />} onClick={() => setConfirm('bulk')}>Generate All Transcripts</Button>
              <Button variant="primary" icon={<Send className="h-4 w-4" />} onClick={() => onNavigate?.('communication')}>
                Publish Results
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 rounded-xl border border-warning-line bg-warning-soft px-5 py-4 sm:flex-row sm:items-center">
            <span className="w-fit shrink-0 rounded-md border border-warning bg-surface px-2 py-1 text-xs font-bold text-warning">DRAFT</span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink">These results are not final</p>
              <p className="text-sm text-ink-soft">
                {blocking
                  ? `Fix the ${ISSUES.length} problems below before these results can go to review.`
                  : stage === 'review'
                    ? 'You are checking these results. When satisfied, send them to the head of department for approval.'
                    : 'Waiting for approval. Transcripts can be previewed but will be marked DRAFT.'}
              </p>
            </div>
            {stage === 'review' && (
              <Button variant="primary" icon={<ArrowRight className="h-4 w-4" />} onClick={() => setStage('approval')}>Send for Approval</Button>
            )}
            {stage === 'approval' && (
              <Button variant="primary" icon={<ShieldCheck className="h-4 w-4" />} onClick={() => { setAck(false); setConfirm('approve') }}>
                Approve Results
              </Button>
            )}
          </div>
        )}

        {blocking && (
          <Panel>
            <div className="border-b border-line px-5 py-4">
              <h2 className="font-semibold">Problems to fix before review</h2>
            </div>
            <ul className="divide-y divide-line">
              {ISSUES.map((iss) => (
                <li key={iss.title} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                  {iss.tone === 'danger' ? <CircleAlert className="h-4 w-4 shrink-0 text-danger" /> : <AlertTriangle className="h-4 w-4 shrink-0 text-warning" />}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink">{iss.title}</p>
                    <p className="text-[13px] text-muted">{iss.detail}</p>
                  </div>
                  <Button size="sm" onClick={() => onNavigate?.(iss.go)}>{iss.action}</Button>
                </li>
              ))}
            </ul>
          </Panel>
        )}

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
          {/* Student list */}
          <Panel className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
              <h2 className="font-semibold">Students</h2>
              <span className="text-sm text-muted tabular">
                {students.length - incomplete} complete · {incomplete} incomplete
              </span>
              <div className="relative ml-auto w-full sm:w-56">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a student" className="h-9 w-full rounded-lg border border-line-strong pl-9 pr-3 text-sm" />
              </div>
            </div>
            <div className="max-h-[520px] overflow-auto">
              <table className="w-full min-w-[620px] text-sm">
                <thead className="sticky top-0 bg-sunken text-left text-[13px] text-ink-soft">
                  <tr className="border-b border-line">
                    <th className="px-5 py-2.5 font-medium">Student no.</th>
                    <th className="px-3 py-2.5 font-medium">Name</th>
                    <th className="px-3 py-2.5 text-right font-medium">Credits earned</th>
                    <th className="px-3 py-2.5 text-right font-medium">GPA</th>
                    <th className="px-5 py-2.5 font-medium">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((x) => (
                    <tr
                      key={x.sn}
                      onClick={() => setSelected(x.sn)}
                      aria-selected={x.sn === selected}
                      className={`cursor-pointer border-b border-line last:border-0 ${x.sn === selected ? 'bg-primary-soft' : 'hover:bg-sunken'}`}
                    >
                      <td className="px-5 py-2.5 font-medium text-ink-soft tabular">{x.id}</td>
                      <td className="px-3 py-2.5 text-ink">{x.name}</td>
                      <td className="px-3 py-2.5 text-right tabular">{x.s.incomplete ? '—' : `${x.s.earned} / ${x.s.credits}`}</td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular">{x.s.gpa === null ? '—' : x.s.gpa.toFixed(2)}</td>
                      <td className="px-5 py-2.5">
                        {x.s.incomplete ? (
                          <Badge tone="warning">Incomplete</Badge>
                        ) : x.s.failed ? (
                          <Badge tone="danger">{x.s.failed} course{x.s.failed > 1 ? 's' : ''} failed</Badge>
                        ) : (
                          <Badge tone="success">Passed all</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                  {visible.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-sm text-muted">
                        No student matches "{query}". Try their student number.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Panel>

          {/* Selected student */}
          <Panel className="flex flex-col self-start">
            <div className="border-b border-line px-5 py-4">
              <p className="text-[13px] text-muted tabular">{sel.id}</p>
              <h2 className="text-lg font-semibold">{sel.name}</h2>
              <p className="text-sm text-muted">CSN – Computer Science and Network · Level 300</p>
            </div>
            <table className="w-full text-sm">
              <thead className="text-left text-[12px] text-muted">
                <tr className="border-b border-line">
                  <th className="px-5 py-2 font-medium">Course</th>
                  <th className="px-2 py-2 text-right font-medium">Cr</th>
                  <th className="px-2 py-2 text-right font-medium">CA</th>
                  <th className="px-2 py-2 text-right font-medium">Exam</th>
                  <th className="px-2 py-2 text-right font-medium">Total</th>
                  <th className="px-5 py-2 text-right font-medium">Grade</th>
                </tr>
              </thead>
              <tbody>
                {sel.s.lines.map((l) => (
                  <tr key={l.code} className="border-b border-line last:border-0">
                    <td className="px-5 py-2">
                      <p className="font-medium text-ink tabular">{l.code}</p>
                      <p className="text-[12px] text-muted">{l.title}</p>
                    </td>
                    <td className="px-2 py-2 text-right tabular">{l.credits}</td>
                    <td className="px-2 py-2 text-right tabular">{l.ca ?? <span className="text-warning">—</span>}</td>
                    <td className="px-2 py-2 text-right tabular">{l.exam ?? <span className="text-warning">—</span>}</td>
                    <td className="px-2 py-2 text-right font-semibold tabular">{l.total ?? '—'}</td>
                    <td className={`px-5 py-2 text-right font-semibold ${l.grade === 'F' ? 'text-danger' : ''}`}>{l.grade ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between border-t border-line bg-sunken px-5 py-3.5">
              <span className="text-sm text-muted">Semester GPA</span>
              <span className="text-xl font-semibold tabular">{sel.s.gpa === null ? 'Incomplete' : sel.s.gpa.toFixed(2)}</span>
            </div>
            <div className="flex flex-col gap-3 p-5">
              {sel.s.incomplete && <Hint tone="warning">A transcript can't be produced until all of this student's marks are entered.</Hint>}
              <Button variant="primary" icon={<FileText className="h-4 w-4" />} disabled={sel.s.incomplete} onClick={onOpenTranscript}>
                Preview Transcript
              </Button>
              {!approved && (
                <p className="flex items-center gap-1.5 text-[13px] text-muted">
                  <Lock className="h-3.5 w-3.5" /> Previews are watermarked DRAFT until approval.
                </p>
              )}
            </div>
          </Panel>
        </div>
      </div>

      <Dialog
        open={confirm === 'approve'}
        onClose={() => setConfirm(null)}
        title="Approve CSN Level 300 results?"
        description="Approving locks all marks for this department and level. Only an administrator can unlock them, and that will be recorded."
        footer={
          <>
            <Button onClick={() => setConfirm(null)}>Cancel</Button>
            <Button variant="success" disabled={!ack} icon={<ShieldCheck className="h-4 w-4" />} onClick={() => { setStage('publication-ready'); setConfirm(null) }}>
              Approve Results
            </Button>
          </>
        }
      >
        <dl className="grid grid-cols-2 gap-3 rounded-lg bg-sunken p-4 text-sm">
          <div><dt className="text-muted">Students</dt><dd className="font-semibold tabular">{students.length}</dd></div>
          <div><dt className="text-muted">Courses</dt><dd className="font-semibold tabular">5</dd></div>
          <div><dt className="text-muted">Approving as</dt><dd className="font-semibold">J. Megoze</dd></div>
          <div><dt className="text-muted">Date</dt><dd className="font-semibold">Fri 14 Feb 2025</dd></div>
        </dl>
        <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm text-ink-soft">
          <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--color-success)]" />
          I have checked these results and confirm they are correct and complete.
        </label>
      </Dialog>

      <Dialog
        open={confirm === 'bulk'}
        onClose={() => setConfirm(null)}
        title={`Generate ${students.length} transcripts?`}
        description="One PDF per student will be created and saved to Documents › Transcripts › 2024-2025 › CSN 300."
        footer={
          <>
            <Button onClick={() => setConfirm(null)}>Cancel</Button>
            <Button variant="primary" icon={<Files className="h-4 w-4" />} onClick={() => setConfirm(null)}>Generate {students.length} PDFs</Button>
          </>
        }
      >
        <Hint>Students with incomplete results are skipped and listed for you afterwards — none are silently left out.</Hint>
      </Dialog>
    </AppShell>
  )
}

export const args = {
  stage: 'approval',
  dialog: 'none',
}

export const argTypes = {
  stage: { control: 'select', options: ['validation', 'review', 'approval', 'publication-ready', 'publication'] },
  dialog: { control: 'radio', options: ['none', 'approve', 'bulk'] },
}

const STAGES = [
  { key: 'draft', label: 'Draft', who: ['Started 3 Feb by J. Megoze', '', 'Marks being entered'] },
  { key: 'validation', label: 'Validation', who: ['Checked 12 Feb · no issues', 'Fixing problems', 'Automatic checks'] },
  { key: 'review', label: 'Review', who: ['Reviewed 13 Feb by J. Megoze', 'You are reviewing', 'Administrator checks'] },
  { key: 'approval', label: 'Approval', who: ['Approved 14 Feb by Dr. M. Tabe', 'Waiting for head of dept.', 'Head of department'] },
  { key: 'publication-ready', label: 'Publication', who: ['Published 15 Feb by J. Megoze', 'Ready to publish', 'Students can see results'] },
] as const

const ISSUES: { title: string; detail: string; action: string; go: NavKey; tone: 'danger' | 'warning' }[] = [
  { title: 'CSN 301 — 5 students have missing marks', detail: 'Bate L., Enow B., Mbeng A., Ngole F., Ojong P.', action: 'Enter Marks', go: 'marks', tone: 'warning' },
  { title: 'CSN 301 — 1 CA mark above 30', detail: 'Ebob Gwendoline Ako has 34. Likely a typing error.', action: 'Fix Mark', go: 'marks', tone: 'danger' },
  { title: 'CSN 307 — 3 exam marks above 70', detail: 'Entered on 11 Feb from an Excel import', action: 'Fix Marks', go: 'marks', tone: 'danger' },
  { title: '1 student registered for no courses', detail: 'CT22A0109 is shared by two students — confirm the correct record', action: 'Review Student', go: 'students', tone: 'warning' },
]
