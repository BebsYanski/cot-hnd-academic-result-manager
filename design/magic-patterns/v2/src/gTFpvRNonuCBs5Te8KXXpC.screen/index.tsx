import React from 'react'
import { ArrowLeft, Download, Printer, ChevronLeft, ChevronRight, ShieldCheck, Lock } from 'lucide-react'
import { AppShell, type NavKey } from '../shared/arm/AppShell'
import { Button, Badge } from '../shared/arm/ui'
import { MARKSHEET, SESSION } from '../shared/arm/data'
import { summaryFor } from '../shared/arm/results'
import { GRADE_SCALE } from '../shared/arm/grading'

type Props = Partial<typeof args> & { onNavigate?: (key: NavKey) => void; onBack?: () => void }

export default function TranscriptPreview(props: Props) {
  const { status, studentSn, onNavigate, onBack } = { ...args, ...props }
  const student = MARKSHEET.find((r) => r.sn === studentSn) ?? MARKSHEET[0]
  const s = summaryFor(student.sn)
  const draft = status === 'draft'

  return (
    <AppShell active="results" onNavigate={onNavigate}>
      {/* Toolbar */}
      <div className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-line bg-surface px-4 py-3 md:px-8">
        <Button variant="ghost" size="sm" icon={<ArrowLeft className="h-4 w-4" />} onClick={onBack}>
          Back to Results
        </Button>
        <div className="flex min-w-0 items-center gap-2 border-l border-line pl-3">
          <button className="rounded-md p-1.5 text-muted hover:bg-sunken" aria-label="Previous student"><ChevronLeft className="h-4 w-4" /></button>
          <span className="truncate text-sm font-medium">{student.name}</span>
          <span className="text-sm text-muted tabular">· {student.sn} of 48</span>
          <button className="rounded-md p-1.5 text-muted hover:bg-sunken" aria-label="Next student"><ChevronRight className="h-4 w-4" /></button>
        </div>
        {draft ? <Badge tone="warning">Draft — not for release</Badge> : <Badge tone="success">Approved</Badge>}
        <div className="ml-auto flex gap-2">
          <Button size="sm" icon={<Printer className="h-4 w-4" />}>Print</Button>
          <Button size="sm" variant="primary" icon={<Download className="h-4 w-4" />}>
            {draft ? 'Download Draft PDF' : 'Download PDF'}
          </Button>
        </div>
      </div>

      <div className="bg-[#e9ecf1] px-3 py-6 md:px-8 md:py-10">
        {draft && (
          <p className="mx-auto mb-4 flex max-w-[820px] items-center gap-2 text-sm text-ink-soft">
            <Lock className="h-4 w-4 text-warning" /> These results are awaiting approval. The PDF will carry a DRAFT watermark until the head of department approves them.
          </p>
        )}

        {/* The document */}
        <article className="relative mx-auto max-w-[820px] overflow-hidden bg-white px-6 py-8 font-serif text-[#1a1a1a] shadow-[0_1px_3px_rgba(16,24,40,0.12),0_8px_24px_rgba(16,24,40,0.08)] sm:px-12 sm:py-12">
          {draft && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
              <span className="-rotate-[30deg] select-none font-sans text-[120px] font-bold tracking-[0.2em] text-warning/10 sm:text-[160px]">DRAFT</span>
            </div>
          )}

          <header className="relative text-center">
            <p className="font-sans text-[10px] tracking-[0.18em] text-[#555]">REPUBLIC OF CAMEROON · PEACE – WORK – FATHERLAND</p>
            <div className="mx-auto mt-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#0e1d38] text-[#0e1d38]">
              <span className="text-lg font-bold">UB</span>
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-wide text-[#0e1d38] sm:text-[28px]">UNIVERSITY OF BUEA</h1>
            <p className="text-[15px] font-semibold">College of Technology</p>
            <p className="text-sm text-[#444]">P.O. Box 63, Buea, South West Region, Cameroon</p>
            <div className="mx-auto mt-5 h-px w-full bg-[#0e1d38]" />
            <div className="mx-auto mt-[3px] h-px w-full bg-[#0e1d38]" />
            <h2 className="mt-5 text-lg font-bold tracking-[0.12em]">STATEMENT OF SEMESTER RESULTS</h2>
            <p className="text-sm text-[#444]">
              Academic Session {SESSION.year} · {SESSION.semester}
            </p>
          </header>

          {/* Student details */}
          <dl className="relative mt-8 grid grid-cols-1 gap-x-10 gap-y-2 text-[14px] sm:grid-cols-2">
            <Row k="Name of student" v={student.name.toUpperCase()} />
            <Row k="Matriculation no." v={student.id} />
            <Row k="Department" v="Computer Science and Network (CSN)" />
            <Row k="Level" v="300" />
            <Row k="Programme" v="Bachelor of Technology (B.Tech)" />
            <Row k="Date of issue" v={draft ? '—' : '17 February 2025'} />
          </dl>

          {/* Results table */}
          <table className="relative mt-8 w-full border-collapse font-sans text-[13px]">
            <thead>
              <tr className="border-y-2 border-[#0e1d38] text-left">
                <th className="py-2 pr-2 font-semibold">Code</th>
                <th className="py-2 pr-2 font-semibold">Course title</th>
                <th className="py-2 px-2 text-center font-semibold">Credits</th>
                <th className="py-2 px-2 text-center font-semibold">CA /30</th>
                <th className="py-2 px-2 text-center font-semibold">Exam /70</th>
                <th className="py-2 px-2 text-center font-semibold">Total</th>
                <th className="py-2 px-2 text-center font-semibold">Grade</th>
                <th className="py-2 pl-2 text-center font-semibold">GP</th>
              </tr>
            </thead>
            <tbody>
              {s.lines.map((l) => (
                <tr key={l.code} className="border-b border-[#d6d9de]">
                  <td className="py-2 pr-2 font-medium tabular whitespace-nowrap">{l.code}</td>
                  <td className="py-2 pr-2">{l.title}</td>
                  <td className="py-2 px-2 text-center tabular">{l.credits}</td>
                  <td className="py-2 px-2 text-center tabular">{l.ca}</td>
                  <td className="py-2 px-2 text-center tabular">{l.exam}</td>
                  <td className="py-2 px-2 text-center font-semibold tabular">{l.total}</td>
                  <td className="py-2 px-2 text-center font-semibold">{l.grade}</td>
                  <td className="py-2 pl-2 text-center tabular">{l.points?.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-b-2 border-[#0e1d38]">
                <td colSpan={2} className="py-2 pr-2 font-semibold">Totals</td>
                <td className="py-2 px-2 text-center font-semibold tabular">{s.credits}</td>
                <td colSpan={5} />
              </tr>
            </tfoot>
          </table>

          {/* Summary */}
          <div className="relative mt-6 grid grid-cols-3 border border-[#0e1d38] font-sans text-center">
            <div className="border-r border-[#0e1d38] px-3 py-3">
              <p className="text-[11px] tracking-wide text-[#555]">CREDITS ATTEMPTED</p>
              <p className="mt-0.5 text-lg font-bold tabular">{s.credits}</p>
            </div>
            <div className="border-r border-[#0e1d38] px-3 py-3">
              <p className="text-[11px] tracking-wide text-[#555]">CREDITS EARNED</p>
              <p className="mt-0.5 text-lg font-bold tabular">{s.earned}</p>
            </div>
            <div className="px-3 py-3">
              <p className="text-[11px] tracking-wide text-[#555]">SEMESTER GPA</p>
              <p className="mt-0.5 text-lg font-bold tabular">{s.gpa?.toFixed(2)} <span className="text-sm font-normal text-[#555]">/ 4.00</span></p>
            </div>
          </div>

          {/* Grade key */}
          <p className="relative mt-4 font-sans text-[11px] leading-relaxed text-[#555]">
            <span className="font-semibold text-[#333]">Grading key: </span>
            {GRADE_SCALE.map((b) => `${b.grade} ${b.min}–${b.max} (${b.points.toFixed(1)})`).join(' · ')}
          </p>

          {/* Signatures */}
          <div className="relative mt-14 grid grid-cols-1 gap-10 text-center text-[13px] sm:grid-cols-3 sm:gap-8">
            {['Head of Department', 'Director, College of Technology', 'Registrar'].map((r, i) => (
              <div key={r}>
                <div className="flex h-10 items-end justify-center">
                  {!draft && i === 0 && <span className="font-serif text-xl italic text-[#1d3a7a]">M. Tabe</span>}
                </div>
                <div className="mx-auto mt-1 h-px w-48 bg-[#333]" />
                <p className="mt-1.5 font-semibold">{r}</p>
                <p className="font-sans text-[11px] text-[#666]">Signature, date & stamp</p>
              </div>
            ))}
          </div>

          <footer className="relative mt-12 flex flex-col gap-1 border-t border-[#d6d9de] pt-3 font-sans text-[10px] text-[#666] sm:flex-row sm:justify-between">
            <span>Ref. COT/CSN/{SESSION.year.replace('/', '-')}/S1/{student.id}</span>
            <span>Verification code: ARM-7Q4K-{student.id.slice(-4)}</span>
            <span>This statement is invalid without an official stamp.</span>
          </footer>
        </article>

        {!draft && (
          <p className="mx-auto mt-4 flex max-w-[820px] items-center gap-2 text-sm text-ink-soft">
            <ShieldCheck className="h-4 w-4 text-success" /> Approved by Dr. M. Tabe on 14 Feb 2025. Generated by J. Megoze.
          </p>
        )}
      </div>
    </AppShell>
  )
}

export const args = {
  status: 'approved',
  studentSn: 1,
}

export const argTypes = {
  status: { control: 'radio', options: ['draft', 'approved'] },
  studentSn: { control: 'number' },
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-3 border-b border-dotted border-[#bbb] pb-1">
      <dt className="w-36 shrink-0 text-[#555]">{k}</dt>
      <dd className="min-w-0 font-semibold tabular">{v}</dd>
    </div>
  )
}
