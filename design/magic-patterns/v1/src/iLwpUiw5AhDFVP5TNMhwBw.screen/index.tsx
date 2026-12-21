import React, { useState } from 'react'
import { Check, AlertTriangle, XCircle, FileText, Files, ShieldCheck, ArrowRight, Lock, Globe, History, CheckCircle2 } from 'lucide-react'

import { Shell, NavKey } from '../shared/arm/Shell'
import { Button, Picker, Badge, Modal, Panel } from '../shared/arm/ui'
import { RESULT_SAMPLE, gradeFor, gpaOf } from '../shared/arm/data'

type Props = Partial<typeof args> & { onNavigate?: (k: NavKey) => void }

export default function ResultsReview(props: Props) {
  const { stage: initialStage, onNavigate } = { ...args, ...props }
  const [stage, setStage] = useState(initialStage)
  const [selected, setSelected] = useState(STUDENTS[10].id)
  const [confirm, setConfirm] = useState<null | 'approve' | 'publish'>(null)
  const [ack, setAck] = useState(false)

  const stageIndex = { review: 2, 'ready-to-approve': 2, approved: 3, published: 4 }[stage] ?? 2
  const issuesOpen = stage === 'review'
  const isDraft = stage === 'review' || stage === 'ready-to-approve'
  const s = STUDENTS.find((x) => x.id === selected) ?? STUDENTS[0]
  const { credits, gpa } = gpaOf(RESULT_SAMPLE.rows)

  return (
    <Shell active="results" onNavigate={onNavigate}>
      <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">Results & Transcripts</h1>
            <p className="mt-1 text-[15px] text-muted">Review each class's results, resolve any problems, then approve and publish.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" icon={<Files size={16} />} disabled={isDraft} title={isDraft ? 'Available after approval' : undefined}>Generate All Transcripts (48)</Button>
            {stage === 'approved' ? (
              <Button variant="success" icon={<Globe size={16} />} onClick={() => { setAck(false); setConfirm('publish') }}>Publish Results</Button>
            ) : stage === 'published' ? null : (
              <Button icon={<ShieldCheck size={16} />} disabled={issuesOpen} onClick={() => { setAck(false); setConfirm('approve') }}>Approve Results</Button>
            )}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-line bg-surface p-4 md:grid-cols-4">
          <Picker label="Academic session" value="2024/2025" options={['2024/2025', '2023/2024']} />
          <Picker label="Semester" value="First Semester" options={['First Semester', 'Second Semester']} />
          <Picker label="Department" value="CSN – Computer Science and Network" options={['CSN – Computer Science and Network', 'EPS – Electrical Power Systems']} />
          <Picker label="Level" value="Level 200" options={['Level 200', 'Level 300', 'Level 400']} />
        </div>

        {/* Stage tracker */}
        <section className="mt-5 rounded-xl border border-line bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">CSN Level 200 · approval progress</h2>
            {isDraft ? <Badge tone="warning">Draft — not final</Badge> : stage === 'approved' ? <Badge tone="success">Approved — not yet published</Badge> : <Badge tone="navy">Published</Badge>}
          </div>
          <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-5 sm:gap-0">
            {STAGES.map((st, i) => {
              const done = i < stageIndex || (stage === 'published' && i === 4)
              const current = i === stageIndex && stage !== 'published'
              return (
                <li key={st.name} className="relative flex items-start gap-3 sm:flex-col sm:items-stretch sm:gap-2 sm:pr-4">
                  <div className="flex items-center sm:w-full">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold ${done ? 'border-success bg-success text-white' : current ? 'border-primary bg-primary-soft text-primary' : 'border-line-strong text-subtle'}`}>
                      {done ? <Check size={15} strokeWidth={3} /> : i + 1}
                    </span>
                    {i < STAGES.length - 1 && <span className={`ml-2 hidden h-0.5 flex-1 sm:block ${done ? 'bg-success' : 'bg-line'}`} />}
                  </div>
                  <div className="min-w-0">
                    <div className={`text-sm font-semibold ${!done && !current ? 'text-muted' : ''}`}>{st.name}</div>
                    <div className="text-xs text-muted">{done || current ? stageMeta(i, stage) : st.who}</div>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>

        <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          {/* Left: checks + students */}
          <div className="flex min-w-0 flex-col gap-5">
            <Panel title="Before approval" description={issuesOpen ? '3 problems must be fixed before these results can be approved.' : 'All checks passed. These results can be approved.'} bodyClassName="">
              <ul>
                {(issuesOpen ? CHECKS_OPEN : CHECKS_OK).map((c) => (
                  <li key={c.label} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-b-0">
                    {c.tone === 'ok' ? <CheckCircle2 size={18} className="shrink-0 text-success" /> : c.tone === 'warn' ? <AlertTriangle size={18} className="shrink-0 text-warning-strong" /> : <XCircle size={18} className="shrink-0 text-danger" />}
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold">{c.label}</div>
                      <div className="text-xs text-muted">{c.detail}</div>
                    </div>
                    {c.action && (
                      <button onClick={() => onNavigate?.('marks')} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline">
                        {c.action} <ArrowRight size={14} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel title="Students" description="48 students · select one to see their result" bodyClassName="max-h-[420px] overflow-y-auto">
              <table className="w-full border-separate border-spacing-0 text-sm">
                <thead>
                  <tr>
                    {['Student', 'Credits', 'GPA', 'Result'].map((h) => (
                      <th key={h} className="sticky top-0 border-b border-line bg-canvas px-4 py-2 text-left text-xs font-semibold text-muted">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {STUDENTS.map((st) => {
                    const on = st.id === selected
                    return (
                      <tr key={st.id} onClick={() => setSelected(st.id)} className={`cursor-pointer transition-colors ${on ? 'bg-primary-soft' : 'hover:bg-canvas'}`}>
                        <td className={`border-b border-line px-4 py-2.5 ${on ? 'shadow-[inset_3px_0_0_var(--color-primary)]' : ''}`}>
                          <button className="text-left" onClick={() => setSelected(st.id)}>
                            <div className="font-semibold">{st.name}</div>
                            <div className="font-mono text-xs text-muted">{st.id}</div>
                          </button>
                        </td>
                        <td className="tabular border-b border-line px-4 py-2.5">{st.credits}/22</td>
                        <td className="tabular border-b border-line px-4 py-2.5 font-semibold">{st.gpa === null ? '—' : st.gpa.toFixed(2)}</td>
                        <td className="border-b border-line px-4 py-2.5">
                          {st.gpa === null ? <Badge tone="warning">Incomplete</Badge> : st.failed ? <Badge tone="danger">{st.failed} to resit</Badge> : <Badge tone="success">Pass</Badge>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </Panel>
          </div>

          {/* Right: result summary */}
          <section className="relative min-w-0 rounded-xl border border-line bg-surface">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-muted">Result summary</div>
                <h2 className="text-lg font-semibold">{s.name}</h2>
                <div className="text-sm text-muted"><span className="font-mono">{s.id}</span> · CSN – Computer Science and Network · Level 200</div>
              </div>
              <Button variant="secondary" size="sm" icon={<FileText size={15} />} onClick={() => onNavigate?.('transcript')}>Preview Transcript</Button>
            </div>
            {isDraft && (
              <div className="flex items-center gap-2 border-b border-line bg-warning-soft/70 px-5 py-2 text-sm text-warning">
                <Lock size={14} /> Draft result. It may still change and must not be shared with the student.
              </div>
            )}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] border-separate border-spacing-0 text-sm">
                <thead>
                  <tr>
                    {['Code', 'Course title', 'Credits', 'CA', 'Exam', 'Total', 'Grade'].map((h, i) => (
                      <th key={h} className={`border-b border-line bg-canvas px-3 py-2 text-xs font-semibold text-muted ${i >= 2 ? 'text-center' : 'text-left'}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {RESULT_SAMPLE.rows.map((r) => {
                    const t = r.ca + r.exam
                    const g = gradeFor(t)
                    return (
                      <tr key={r.code}>
                        <td className="border-b border-line px-3 py-2.5 font-mono text-[13px] font-medium">{r.code}</td>
                        <td className="border-b border-line px-3 py-2.5">{r.title}</td>
                        <td className="tabular border-b border-line px-3 py-2.5 text-center">{r.credits}</td>
                        <td className="tabular border-b border-line px-3 py-2.5 text-center">{r.ca}</td>
                        <td className="tabular border-b border-line px-3 py-2.5 text-center">{r.exam}</td>
                        <td className="tabular border-b border-line px-3 py-2.5 text-center font-semibold">{t}</td>
                        <td className="border-b border-line px-3 py-2.5 text-center">
                          <span className={`inline-block min-w-8 rounded px-1.5 py-0.5 text-[13px] font-bold ${g.grade === 'F' ? 'bg-danger-soft text-danger' : 'bg-canvas'}`}>{g.grade}</span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="grid grid-cols-3 gap-px border-t border-line bg-line">
              {[
                ['Credits attempted', credits],
                ['Credits earned', credits],
                ['Semester GPA', gpa.toFixed(2)],
              ].map(([k, v], i) => (
                <div key={k as string} className={`bg-surface px-5 py-4 ${i === 2 ? '' : ''}`}>
                  <div className="text-xs font-semibold text-muted">{k}</div>
                  <div className={`tabular mt-0.5 font-semibold ${i === 2 ? 'text-2xl text-ink' : 'text-lg'}`}>{v}</div>
                </div>
              ))}
            </div>

            <div className="border-t border-line px-5 py-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><History size={15} className="text-muted" /> Activity</div>
              <ul className="space-y-2.5 text-sm">
                {activity(stage).map((a) => (
                  <li key={a.what} className="flex gap-3">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-line-strong" />
                    <span className="min-w-0"><span className="font-semibold">{a.what}</span> <span className="text-muted">— {a.who}, {a.when}</span></span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>

      <Modal
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        title={confirm === 'publish' ? 'Publish CSN Level 200 results?' : 'Approve CSN Level 200 results?'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirm(null)}>Cancel</Button>
            <Button
              variant={confirm === 'publish' ? 'success' : 'primary'}
              disabled={!ack}
              onClick={() => { setStage(confirm === 'publish' ? 'published' : 'approved'); setConfirm(null) }}
            >
              {confirm === 'publish' ? 'Publish 48 Results' : 'Approve 48 Results'}
            </Button>
          </>
        }
      >
        {confirm === 'publish' ? (
          <p className="text-[15px]">Publishing makes these results official and available for transcripts and distribution to students. Published results can only be changed through a formal correction, which is recorded.</p>
        ) : (
          <p className="text-[15px]">Approval locks all 7 marksheets for CSN Level 200. Lecturers will no longer be able to change marks unless you reopen a marksheet. Results are <strong>not</strong> shared with students until you publish them.</p>
        )}
        <dl className="mt-4 grid grid-cols-3 gap-3 rounded-lg bg-canvas p-3 text-center text-sm">
          <div><dt className="text-xs text-muted">Students</dt><dd className="tabular font-semibold">48</dd></div>
          <div><dt className="text-xs text-muted">Courses</dt><dd className="tabular font-semibold">7</dd></div>
          <div><dt className="text-xs text-muted">Pass rate</dt><dd className="tabular font-semibold">81%</dd></div>
        </dl>
        <label className="mt-4 flex items-start gap-3 text-sm">
          <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]" />
          <span>I have checked these results and I am authorised to {confirm === 'publish' ? 'publish' : 'approve'} them. This action is recorded under my name, Mr. Megoze.</span>
        </label>
      </Modal>
    </Shell>
  )
}

export const args = {
  stage: 'review',
}

export const argTypes = {
  stage: { control: 'select', options: ['review', 'ready-to-approve', 'approved', 'published'] },
}

const STAGES = [
  { name: 'Draft', who: 'Marks being entered' },
  { name: 'Validation', who: 'Automatic checks' },
  { name: 'Review', who: 'Results administrator' },
  { name: 'Approval', who: 'Head of Department' },
  { name: 'Publication', who: 'Released to students' },
]

function stageMeta(i: number, stage: string) {
  return [
    'Completed 18 Jan 2025',
    'Passed 20 Jan 2025',
    stage === 'review' ? 'In progress — you' : 'Reviewed by Mr. Megoze, 22 Jan',
    stage === 'approved' || stage === 'published' ? 'Dr. F. Tabi, 24 Jan 2025' : 'Waiting for review',
    stage === 'published' ? 'Mr. Megoze, 27 Jan 2025' : 'Not published',
  ][i]
}

function activity(stage: string) {
  const base = [
    { what: 'Submitted for review', who: 'Dr. F. Tabi', when: '20 Jan 2025, 16:05' },
    { what: 'CSN205 marks corrected (4 students)', who: 'Mr. Megoze', when: '21 Jan 2025, 10:22' },
  ]
  if (stage === 'approved' || stage === 'published') base.unshift({ what: 'Approved', who: 'Dr. F. Tabi, Head of Department', when: '24 Jan 2025, 09:10' })
  if (stage === 'published') base.unshift({ what: 'Published', who: 'Mr. Megoze', when: '27 Jan 2025, 11:48' })
  return base
}

const CHECKS_OPEN = [
  { label: 'Outstanding marks', detail: 'CSN201 — 5 students have no exam or CA mark', tone: 'bad', action: 'Enter marks' },
  { label: 'Invalid entries', detail: 'CSN201 — 1 CA mark is above the maximum of 30', tone: 'bad', action: 'Fix mark' },
  { label: 'Marksheet not started', detail: 'CSN209 Operating Systems Fundamentals', tone: 'bad', action: 'Open' },
  { label: 'Missing records', detail: '2 students registered without a date of birth (needed on transcripts)', tone: 'warn', action: 'Review' },
  { label: 'Duplicate student numbers', detail: 'None found', tone: 'ok' },
]
const CHECKS_OK = [
  { label: 'Outstanding marks', detail: 'Every student has complete marks in all 7 courses', tone: 'ok' },
  { label: 'Invalid entries', detail: 'All marks are within the permitted range', tone: 'ok' },
  { label: 'Missing records', detail: 'All students have the details needed for transcripts', tone: 'ok' },
  { label: 'Duplicate student numbers', detail: 'None found', tone: 'ok' },
]

const STUDENTS = [
  { id: 'CT23A0104', name: 'Abang Clarisse Mbi', credits: 22, gpa: 2.41, failed: 0 },
  { id: 'CT23A0107', name: 'Achu Brandon Ngwa', credits: 22, gpa: 1.55, failed: 2 },
  { id: 'CT23A0112', name: 'Akwo Desmond Tita', credits: 22, gpa: 3.27, failed: 0 },
  { id: 'CT23A0118', name: 'Bate Lorraine Enow', credits: 18, gpa: null, failed: 0 },
  { id: 'CT23A0121', name: 'Che Valentine Fru', credits: 22, gpa: 1.18, failed: 3 },
  { id: 'CT23A0126', name: 'Ebai Mirabel Ako', credits: 22, gpa: 2.82, failed: 0 },
  { id: 'CT23A0130', name: 'Fombang Ivan Neba', credits: 22, gpa: 2.05, failed: 0 },
  { id: 'CT23A0133', name: 'Kum Patience Ndum', credits: 18, gpa: null, failed: 0 },
  { id: 'CT23A0139', name: 'Lyonga Samuel Esua', credits: 18, gpa: null, failed: 0 },
  { id: 'CT23A0142', name: 'Mbah Gilbert Tanjong', credits: 22, gpa: 1.86, failed: 1 },
  { id: 'CT23A0147', name: 'Ndam Rosine Fokwa', credits: 22, gpa: 3.59, failed: 0 },
  { id: 'CT23A0156', name: 'Ojong Bertha Agbor', credits: 22, gpa: 2.36, failed: 0 },
  { id: 'CT23A0171', name: 'Yuh Gladys Nsom', credits: 22, gpa: 3.55, failed: 0 },
]
