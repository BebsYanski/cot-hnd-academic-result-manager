import React from 'react'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardPaste,
  FileSpreadsheet,
  GraduationCap,
  HelpCircle,
  Keyboard,
  LifeBuoy,
  PenLine,
  Printer,
  ShieldCheck,
} from 'lucide-react'
import { GRADE_SCALE } from '@srm/core'
import { Badge, Button, Hint, PageHeader, Panel, StatusBadge } from '../shared/ui'
import { useStore } from '../shared/store'
import type { EntryStatus } from '../shared/types'

const STATUS_HELP: { status: EntryStatus; meaning: string; next: string }[] = [
  { status: 'Not Started', meaning: 'No marks have been entered on this marksheet yet.', next: 'Open Mark Entry or import from Excel.' },
  { status: 'In Progress', meaning: 'Some students have complete marks; others are still missing CA or exam.', next: 'Finish the missing rows in Mark Entry.' },
  { status: 'Completed', meaning: 'Every student has a valid CA and exam mark, but the marksheet has not been submitted.', next: 'Submit for review from Mark Entry or Results & Transcripts.' },
  { status: 'Needs Attention', meaning: 'At least one mark is out of range, or a submitted marksheet still has problems.', next: 'Fix the highlighted cells in Mark Entry.' },
  { status: 'Submitted for Review', meaning: 'The marksheet is locked and waiting for approval.', next: 'Approve it in Results & Transcripts.' },
  { status: 'Approved', meaning: 'Approved, locked and stamped with the approver and date. It feeds reports once published.', next: 'Publish it in Results & Transcripts.' },
]

const FAQ = [
  {
    q: 'A mark cell is blank — will it count as zero?',
    a: 'No. Blank cells stay “missing” and are excluded from totals, grades and GPA. A zero only counts when you deliberately type 0. This differs from the old Excel sheets, where blank cells could turn into 0 and grade F.',
  },
  {
    q: 'How do I move marks from Excel into the app?',
    a: 'Two ways. For a few rows, copy the CA and Exam columns in Excel, click the first CA cell in Mark Entry and paste. For a whole file, use Import & Export → choose the course → upload .xlsx or .csv → match columns → review the validation preview → confirm. Blocked rows are skipped, and overwriting existing marks always asks for confirmation.',
  },
  {
    q: 'I made a mistake. Can I undo it?',
    a: 'Yes. Click Undo (top bar or Mark Entry toolbar) to revert the most recent marks edit or import. Undo covers marksheets; approvals and publications are intentionally not undoable — they stay in the approval ledger with actor and time.',
  },
  {
    q: 'What is the difference between Approved and Published?',
    a: 'Approval confirms the marks are correct and locks the marksheet. Publication makes the approved results available for official reports and transcripts. Reports and official transcripts only ever use results that have been approved (and transcripts become official only when every course is published).',
  },
  {
    q: 'Why does a transcript say “DRAFT COPY”?',
    a: 'A transcript is official only when every course listed on it has been approved and published. Until then it is watermarked DRAFT, pending courses show as “Pending”, and the GPA is marked provisional if it excludes incomplete courses.',
  },
  {
    q: 'How is the GPA calculated?',
    a: 'For each course with a complete, valid mark: grade points × credit value = quality points. Semester GPA = total quality points ÷ total credits of those courses. Example: A (4.0) in a 4-credit course gives 16.0 quality points.',
  },
  {
    q: 'Where is my data stored?',
    a: 'In this prototype, everything is saved in this browser’s local storage on this computer. Nothing is uploaded. Use Settings → Create backup to download a JSON copy, and Restore to load it on another machine or browser. The desktop release will use a local database file with automatic backups.',
  },
  {
    q: 'Which grading scale is used?',
    a: 'The HND scale from the legacy workbooks: A 80–100 (4.0), B+ 70–79 (3.5), B 60–69 (3.0), C+ 55–59 (2.5), C 50–54 (2.0), D+ 45–49 (1.5), D 40–44 (1.0), F 0–39 (0). The scale is locked in Settings.',
  },
]

export function Help() {
  const { go } = useStore()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Help & Support"
        description="A short guide to entering marks, checking results and issuing transcripts — written for administrators moving from Excel."
      />

      {/* Onboarding */}
      <Panel title="Get started in four steps" description="Follow these steps for each course, each semester.">
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Step
            n={1}
            icon={<PenLine className="h-5 w-5" />}
            title="Enter or import marks"
            body="Open Mark Entry for a course and type CA (/30) and Exam (/70), or import a whole sheet from Excel. Totals and grades appear as you type."
            action={<Button size="sm" variant="primary" onClick={() => go('mark-entry')}>Open Mark Entry <ArrowRight className="h-3.5 w-3.5" /></Button>}
          />
          <Step
            n={2}
            icon={<FileSpreadsheet className="h-5 w-5" />}
            title="Fix the highlights"
            body="Amber rows are missing marks; red rows have marks above the maximum. Nothing can be submitted until every row is valid."
            action={<Button size="sm" onClick={() => go('import-export')}>Import from Excel</Button>}
          />
          <Step
            n={3}
            icon={<ShieldCheck className="h-5 w-5" />}
            title="Submit, approve, publish"
            body="Submit a completed marksheet for review, approve it with a confirmation dialog, then publish it. Each step is stamped with the actor and time."
            action={<Button size="sm" onClick={() => go('results')}>Review & approve</Button>}
          />
          <Step
            n={4}
            icon={<Printer className="h-5 w-5" />}
            title="Print transcripts & reports"
            body="Preview a single transcript or a whole department/level, print or save as PDF. Official statistics only use approved results."
            action={<Button size="sm" onClick={() => go('reports')}>Open reports</Button>}
          />
        </ol>
      </Panel>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Status legend */}
        <Panel padded={false} title="What each status means">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse">
              <thead>
                <tr className="border-b border-line bg-sunken text-left text-xs font-semibold uppercase tracking-wide text-muted">
                  <th className="px-5 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Meaning</th>
                  <th className="px-5 py-2.5">What to do next</th>
                </tr>
              </thead>
              <tbody>
                {STATUS_HELP.map((row) => (
                  <tr key={row.status} className="border-b border-line align-top last:border-0">
                    <td className="px-5 py-3"><StatusBadge status={row.status} /></td>
                    <td className="px-3 py-3 text-[13px] leading-5 text-ink-soft">{row.meaning}</td>
                    <td className="px-5 py-3 text-[13px] leading-5 text-ink-soft">{row.next}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        {/* Keyboard & tips */}
        <div className="space-y-6">
          <Panel title="Keyboard & Excel tips">
            <ul className="space-y-3 text-[13px] leading-5 text-ink-soft">
              <li className="flex gap-2.5"><Keyboard className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> <span><strong>Enter</strong> moves to the cell below in the same column. <strong>↑ / ↓</strong> also move between rows.</span></li>
              <li className="flex gap-2.5"><ClipboardPaste className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> <span>Copy the <strong>CA and Exam</strong> columns in Excel, click the first CA cell, and press <strong>Ctrl+V</strong>. Two columns paste side by side; more rows paste downwards.</span></li>
              <li className="flex gap-2.5"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> <span>Pasted text such as “absent” is ignored and reported; blank cells clear a mark to missing rather than setting 0.</span></li>
              <li className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> <span>Every keystroke saves automatically — watch the <strong>All changes saved</strong> indicator in the top bar.</span></li>
              <li className="flex gap-2.5"><BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> <span>Changed your mind? Use <strong>Undo</strong> in the top bar to revert the last cell edit, paste or import.</span></li>
            </ul>
          </Panel>

          <Panel title="How grades and GPA are worked out">
            <div className="grid grid-cols-1 gap-3 text-[13px] leading-5 text-ink-soft sm:grid-cols-3">
              <div className="rounded-lg border border-line bg-sunken p-3">
                <p className="font-semibold text-ink">1. Total</p>
                <p className="mt-1">CA out of 30 + Exam out of 70 = Total out of 100.</p>
              </div>
              <div className="rounded-lg border border-line bg-sunken p-3">
                <p className="font-semibold text-ink">2. Grade & points</p>
                <p className="mt-1">The total gives a letter grade and grade points from the locked scale.</p>
              </div>
              <div className="rounded-lg border border-line bg-sunken p-3">
                <p className="font-semibold text-ink">3. GPA</p>
                <p className="mt-1">Σ (grade points × credits) ÷ Σ credits, using complete courses only.</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {GRADE_SCALE.map((b) => (
                <span key={b.grade} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs">
                  <span className="font-mono font-semibold text-ink">{b.grade}</span>
                  <span className="text-muted">{b.range} · {b.points.toFixed(1)} pts</span>
                </span>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      {/* FAQ */}
      <Panel title="Frequently asked questions">
        <div className="divide-y divide-line">
          {FAQ.map((item) => (
            <details key={item.q} className="group py-3 first:pt-0 last:pb-0">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink">
                <span className="flex items-start gap-2.5">
                  <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {item.q}
                </span>
                <span className="shrink-0 text-xs font-medium text-muted group-open:hidden">Show answer</span>
                <span className="hidden shrink-0 text-xs font-medium text-muted group-open:inline">Hide answer</span>
              </summary>
              <p className="ml-[26px] mt-2 max-w-3xl text-[13px] leading-6 text-ink-soft">{item.a}</p>
            </details>
          ))}
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel className="xl:col-span-2" title="Still stuck?">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary"><LifeBuoy className="h-6 w-6" /></span>
            <div className="min-w-0 flex-1 text-[13px] leading-6 text-ink-soft">
              <p className="font-semibold text-ink">College of Technology ICT Helpdesk (demo contact)</p>
              <p>Visit the ICT office at the College of Technology, or contact the academic administrator who set up this workspace. Before reporting a problem, create a backup from Settings so your data is safe.</p>
            </div>
            <Button onClick={() => go('settings')}>Settings & backup</Button>
          </div>
        </Panel>
        <Panel title="Glossary">
          <dl className="space-y-2 text-[13px] leading-5">
            {[
              ['HND', 'Higher National Diploma'],
              ['CA', 'Continuous Assessment — marked out of 30'],
              ['Exam', 'End-of-semester examination — marked out of 70'],
              ['GPA', 'Grade Point Average on a 4.0 scale'],
              ['ST_NO', 'Student number (matricule), the unique identifier'],
              ['CSE', 'Course / subject code, e.g. CSN 301'],
            ].map(([term, def]) => (
              <div key={term} className="flex gap-3">
                <dt className="w-16 shrink-0 font-mono text-xs font-semibold text-navy">{term}</dt>
                <dd className="text-ink-soft">{def}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>

      <Hint tone="info">
        <GraduationCap className="mr-1 inline h-3.5 w-3.5" /> New here? Start with <button type="button" className="font-semibold underline" onClick={() => go('dashboard')}>the Dashboard</button> to see the current session at a glance, or jump straight to <button type="button" className="font-semibold underline" onClick={() => go('mark-entry')}>Mark Entry</button>.
      </Hint>
    </div>
  )
}

function Step({ n, icon, title, body, action }: { n: number; icon: React.ReactNode; title: string; body: string; action: React.ReactNode }) {
  return (
    <li className="flex flex-col rounded-xl border border-line bg-sunken p-4">
      <div className="flex items-center justify-between">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface text-navy ring-1 ring-line">{icon}</span>
        <Badge tone="neutral" dot={false}>Step {n}</Badge>
      </div>
      <p className="mt-3 font-display text-[17px] font-semibold text-ink">{title}</p>
      <p className="mt-1 flex-1 text-[13px] leading-5 text-ink-soft">{body}</p>
      <div className="mt-3">{action}</div>
    </li>
  )
}
