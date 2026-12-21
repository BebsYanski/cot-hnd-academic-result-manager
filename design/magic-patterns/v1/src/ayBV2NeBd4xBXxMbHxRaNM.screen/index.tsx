import React, { useState } from 'react'
import { ArrowLeft, Download, Printer, Files, ChevronLeft, ChevronRight, GraduationCap, CheckCircle2 } from 'lucide-react'

import { Shell, NavKey } from '../shared/arm/Shell'
import { Button, Badge, Modal, Progress } from '../shared/arm/ui'
import { RESULT_SAMPLE, gradeFor, gpaOf } from '../shared/arm/data'

type Props = Partial<typeof args> & { onNavigate?: (k: NavKey) => void }

export default function TranscriptPreview(props: Props) {
  const { status, onNavigate } = { ...args, ...props }
  const [bulk, setBulk] = useState<'closed' | 'confirm' | 'running' | 'done'>('closed')
  const [progress, setProgress] = useState(0)
  const st = RESULT_SAMPLE.student
  const { credits, points, gpa } = gpaOf(RESULT_SAMPLE.rows)
  const draft = status === 'draft'

  function runBulk() {
    setBulk('running')
    setProgress(0)
    let p = 0
    const t = setInterval(() => {
      p += 12
      setProgress(Math.min(100, p))
      if (p >= 100) {
        clearInterval(t)
        setBulk('done')
      }
    }, 180)
  }

  return (
    <Shell active="transcript" onNavigate={onNavigate}>
      <div className="flex flex-col">
        {/* Toolbar */}
        <div className="sticky top-0 z-20 flex flex-col gap-3 border-b border-line bg-surface px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button onClick={() => onNavigate?.('results')} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-semibold text-primary hover:bg-primary-soft">
              <ArrowLeft size={16} /> Results
            </button>
            <span className="h-5 w-px bg-line" />
            <div className="flex items-center gap-1">
              <button className="rounded-md p-1.5 text-muted hover:bg-canvas" aria-label="Previous student"><ChevronLeft size={18} /></button>
              <div className="min-w-0 px-1 text-sm">
                <span className="font-semibold">{st.name}</span> <span className="text-muted">· 11 of 48</span>
              </div>
              <button className="rounded-md p-1.5 text-muted hover:bg-canvas" aria-label="Next student"><ChevronRight size={18} /></button>
            </div>
            {draft ? <Badge tone="warning">Draft</Badge> : <Badge tone="success">Approved</Badge>}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" icon={<Printer size={15} />} disabled={draft}>Print</Button>
            <Button variant="secondary" size="sm" icon={<Download size={15} />} disabled={draft}>Download PDF</Button>
            <Button size="sm" icon={<Files size={15} />} disabled={draft} onClick={() => setBulk('confirm')}>Generate Transcripts for Class</Button>
          </div>
        </div>
        {draft && (
          <div className="border-b border-warning-strong/30 bg-warning-soft px-4 py-2.5 text-center text-sm text-warning sm:px-6">
            This is a preview of draft results. Printing and PDF download become available once CSN Level 200 results are approved.
          </div>
        )}

        {/* Document */}
        <div className="px-3 py-8 sm:px-6">
          <article className="relative mx-auto w-full max-w-[820px] bg-white px-6 py-8 font-serif text-[#1a1a1a] shadow-[0_1px_3px_rgba(15,30,61,0.08),0_12px_32px_rgba(15,30,61,0.08)] sm:px-14 sm:py-12">
            {draft && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
                <span className="-rotate-[30deg] select-none text-[120px] font-bold tracking-widest text-[#b8322a]/[0.07] sm:text-[160px]">DRAFT</span>
              </div>
            )}

            {/* Heading */}
            <header className="relative flex flex-col items-center border-b-2 border-[#0f1e3d] pb-5 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#0f1e3d] text-[#0f1e3d]">
                <GraduationCap size={28} />
              </div>
              <div className="text-[13px] tracking-[0.2em] text-[#444]">REPUBLIC OF CAMEROON</div>
              <h1 className="mt-1 text-xl font-bold tracking-wide text-[#0f1e3d] sm:text-2xl">UNIVERSITY OF BUEA</h1>
              <div className="mt-0.5 text-base font-semibold">College of Technology</div>
              <div className="text-sm text-[#444]">Department of Computer Science and Network</div>
              <div className="mt-4 border-y border-[#0f1e3d] px-6 py-1 text-sm font-bold tracking-[0.18em] text-[#0f1e3d]">STATEMENT OF RESULTS</div>
            </header>

            {/* Student info */}
            <section className="relative mt-6 grid grid-cols-1 gap-x-10 gap-y-2 text-[14px] sm:grid-cols-2">
              {[
                ['Name', st.name],
                ['Matriculation No.', st.id],
                ['Programme', `${st.dept} – ${st.deptName}`],
                ['Level', String(st.level)],
                ['Academic Session', '2024/2025'],
                ['Semester', 'First Semester'],
                ['Date of Birth', st.dob],
                ['Gender', st.gender],
              ].map(([k, v]) => (
                <div key={k} className="flex gap-3 border-b border-dotted border-[#bbb] pb-1">
                  <span className="w-36 shrink-0 text-[#555]">{k}</span>
                  <span className={`font-semibold ${k === 'Matriculation No.' ? 'font-mono text-[13px]' : ''}`}>{v}</span>
                </div>
              ))}
            </section>

            {/* Results table */}
            <div className="relative mt-7 overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-[13.5px]">
                <thead>
                  <tr className="bg-[#0f1e3d] text-white">
                    {['Code', 'Course Title', 'Cr.', 'CA', 'Exam', 'Total', 'Grade', 'GP'].map((h, i) => (
                      <th key={h} className={`border border-[#0f1e3d] px-2 py-2 font-semibold ${i === 1 ? 'text-left' : 'text-center'}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {RESULT_SAMPLE.rows.map((r, i) => {
                    const t = r.ca + r.exam
                    const g = gradeFor(t)
                    return (
                      <tr key={r.code} className={i % 2 ? 'bg-[#f6f7f9]' : ''}>
                        <td className="border border-[#ccc] px-2 py-1.5 text-center font-mono text-[12.5px]">{r.code}</td>
                        <td className="border border-[#ccc] px-2 py-1.5">{r.title}</td>
                        <td className="tabular border border-[#ccc] px-2 py-1.5 text-center">{r.credits}</td>
                        <td className="tabular border border-[#ccc] px-2 py-1.5 text-center">{r.ca}</td>
                        <td className="tabular border border-[#ccc] px-2 py-1.5 text-center">{r.exam}</td>
                        <td className="tabular border border-[#ccc] px-2 py-1.5 text-center font-semibold">{t}</td>
                        <td className="border border-[#ccc] px-2 py-1.5 text-center font-bold">{g.grade}</td>
                        <td className="tabular border border-[#ccc] px-2 py-1.5 text-center">{(g.point * r.credits).toFixed(1)}</td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot>
                  <tr className="font-semibold">
                    <td colSpan={2} className="border border-[#ccc] px-2 py-2 text-right">Totals</td>
                    <td className="tabular border border-[#ccc] px-2 py-2 text-center">{credits}</td>
                    <td colSpan={4} className="border border-[#ccc] px-2 py-2" />
                    <td className="tabular border border-[#ccc] px-2 py-2 text-center">{points.toFixed(1)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Summary */}
            <section className="relative mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <dl className="grid grid-cols-3 gap-0 border border-[#0f1e3d] text-center text-[13px] sm:w-[360px]">
                {[
                  ['Credits Attempted', credits],
                  ['Credits Earned', credits],
                  ['Semester GPA', gpa.toFixed(2)],
                ].map(([k, v], i) => (
                  <div key={k as string} className={`px-2 py-2.5 ${i < 2 ? 'border-r border-[#0f1e3d]' : 'bg-[#0f1e3d] text-white'}`}>
                    <dt className={i < 2 ? 'text-[#555]' : 'text-white/80'}>{k}</dt>
                    <dd className="tabular mt-0.5 text-lg font-bold">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="text-[12px] leading-relaxed text-[#555] sm:max-w-[300px]">
                <div className="font-semibold text-[#1a1a1a]">Grading key</div>
                A 80–100 (4.0) · B+ 70–79 (3.5) · B 60–69 (3.0) · C+ 55–59 (2.5) · C 50–54 (2.0) · D+ 45–49 (1.5) · D 40–44 (1.0) · F 0–39 (0)
              </div>
            </section>

            {/* Signatures */}
            <section className="relative mt-14 grid grid-cols-1 gap-10 text-center text-[13px] sm:grid-cols-3 sm:gap-6">
              {[
                ['Head of Department', draft ? '' : 'Dr. F. Tabi'],
                ['Director, College of Technology', ''],
                ['Registrar', ''],
              ].map(([role, name]) => (
                <div key={role}>
                  <div className="h-10 font-[cursive] text-lg text-[#0f1e3d]/80">{name}</div>
                  <div className="border-t border-[#1a1a1a] pt-1.5 font-semibold">{role}</div>
                  <div className="text-[#777]">Signature & date</div>
                </div>
              ))}
            </section>

            <footer className="relative mt-10 flex flex-col gap-1 border-t border-[#ccc] pt-3 text-[11px] text-[#777] sm:flex-row sm:justify-between">
              <span>Any alteration renders this document invalid. Not valid without the official stamp.</span>
              <span className="font-mono">Ref. COT/CSN/2425/S1/0147 · Generated 27 Jan 2025</span>
            </footer>
          </article>
        </div>
      </div>

      <Modal
        open={bulk !== 'closed'}
        onClose={() => bulk !== 'running' && setBulk('closed')}
        title={bulk === 'done' ? '48 transcripts are ready' : 'Generate transcripts for CSN Level 200'}
        footer={
          bulk === 'confirm' ? (
            <>
              <Button variant="secondary" onClick={() => setBulk('closed')}>Cancel</Button>
              <Button icon={<Files size={16} />} onClick={runBulk}>Generate 48 PDFs</Button>
            </>
          ) : bulk === 'done' ? (
            <>
              <Button variant="secondary" onClick={() => setBulk('closed')}>Close</Button>
              <Button icon={<Download size={16} />}>Download All (ZIP)</Button>
            </>
          ) : undefined
        }
      >
        {bulk === 'confirm' && (
          <div className="space-y-3 text-[15px]">
            <p>One PDF will be created for each of the 48 students, using approved results only.</p>
            <p className="text-sm text-muted">Files are saved to <span className="font-mono text-ink">Documents › Transcripts › 2024-2025 S1 › CSN L200</span></p>
          </div>
        )}
        {bulk === 'running' && (
          <div>
            <div className="mb-2 flex justify-between text-sm"><span>Creating transcripts…</span><span className="tabular font-semibold">{Math.round((progress / 100) * 48)} of 48</span></div>
            <Progress value={progress} />
          </div>
        )}
        {bulk === 'done' && (
          <div className="flex items-start gap-3">
            <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-success" />
            <p className="text-[15px]">All 48 transcripts were created successfully and saved to your Transcripts folder.</p>
          </div>
        )}
      </Modal>
    </Shell>
  )
}

export const args = {
  status: 'approved',
}

export const argTypes = {
  status: { control: 'radio', options: ['approved', 'draft'] },
}
