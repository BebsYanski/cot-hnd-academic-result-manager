import React, { useState } from 'react'
import {
  ArrowRight,
  CalendarPlus,
  UserPlus,
  FileSpreadsheet,
  PencilLine,
  FileText,
  BarChart3,
  Check,
  CircleDot,
  Circle,
  AlertTriangle,
  Clock,
  Sparkles,
} from 'lucide-react'

import { Shell, NavKey } from '../shared/arm/Shell'
import { Button, Picker, Progress, Panel, Badge, Modal, EmptyState } from '../shared/arm/ui'
import { DEPARTMENTS, COURSES } from '../shared/arm/data'

type Props = Partial<typeof args> & { onNavigate?: (k: NavKey) => void }

export default function Dashboard(props: Props) {
  const { state, greetingName, onNavigate } = { ...args, ...props }
  const [tour, setTour] = useState(state === 'first-time' ? 0 : -1)
  const empty = state === 'empty-session'

  const totalStudents = empty ? 0 : DEPARTMENTS.reduce((s, d) => s + d.students, 0)
  const totalCourses = empty ? 0 : DEPARTMENTS.reduce((s, d) => s + d.courses, 0)
  const completeSheets = empty ? 0 : DEPARTMENTS.reduce((s, d) => s + d.complete, 0)
  const awaiting = empty ? 0 : COURSES.filter((c) => c.status === 'Submitted for Review').length + 3
  const attention = COURSES.filter((c) => c.status === 'Needs Attention' || c.status === 'In Progress' || c.status === 'Not Started')

  return (
    <Shell active="dashboard" onNavigate={onNavigate}>
      <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Greeting */}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">Good morning{greetingName ? `, ${greetingName}` : ''}. Welcome back.</h1>
          <p className="text-[15px] text-muted">Manage academic records, enter marks and generate results from one place.</p>
        </div>

        {/* Context selector */}
        <div className="mt-6 rounded-xl border border-line bg-surface p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.4fr_auto] lg:items-end">
            <Picker label="Academic session" value="2024/2025" options={['2024/2025', '2023/2024', '2022/2023']} />
            <Picker label="Semester" value="First Semester" options={['First Semester', 'Second Semester']} />
            <Picker label="Level" value="All levels" options={['All levels', 'Level 200', 'Level 300', 'Level 400']} />
            <Picker label="Department / speciality" value="All departments" options={['All departments', ...DEPARTMENTS.map((d) => d.code + (d.name ? ' – ' + d.name : ''))]} />
            <p className="text-xs text-muted sm:col-span-2 lg:col-span-1 lg:pb-3 lg:text-right">Everything below follows<br className="hidden lg:block" /> these choices.</p>
          </div>
        </div>

        {/* Summary strip */}
        <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3 xl:grid-cols-6">
          {[
            { label: 'Total students', value: totalStudents.toLocaleString(), go: 'students' },
            { label: 'Active departments', value: empty ? 0 : DEPARTMENTS.length, go: 'departments' },
            { label: 'Courses', value: totalCourses, go: 'courses' },
            { label: 'Marksheets completed', value: `${completeSheets} / ${totalCourses}`, go: 'marks' },
            { label: 'Results awaiting review', value: awaiting, go: 'results', warn: awaiting > 0 },
            { label: 'Results published', value: 0, go: 'results' },
          ].map((s) => (
            <button
              key={s.label}
              onClick={() => onNavigate?.(s.go as NavKey)}
              className="bg-surface px-5 py-4 text-left transition-colors hover:bg-canvas"
            >
              <dt className="text-xs font-semibold text-muted">{s.label}</dt>
              <dd className={`tabular mt-1 text-2xl font-semibold ${s.warn ? 'text-warning' : 'text-ink'}`}>{s.value}</dd>
            </button>
          ))}
        </dl>

        {empty ? (
          <Panel className="mt-6">
            <EmptyState
              icon={<CalendarPlus size={26} />}
              title="This session has no students or courses yet"
              body="Start by copying departments and courses from last session, then import your student list from Excel. Existing marks are never copied or changed."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button icon={<CalendarPlus size={16} />} onClick={() => onNavigate?.('sessions')}>Copy structure from 2023/2024</Button>
                  <Button variant="secondary" icon={<FileSpreadsheet size={16} />} onClick={() => onNavigate?.('import')}>Import Students from Excel</Button>
                </div>
              }
            />
          </Panel>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Left: next step + workflow */}
            <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
              {/* Next step — the thing that wins */}
              <section className="rounded-xl bg-navy p-6 text-white sm:p-7">
                <div className="flex items-center gap-2 text-sm font-medium text-navy-text">
                  <CircleDot size={16} className="text-warning-strong" /> Your next step · Step 4 of the results cycle
                </div>
                <h2 className="mt-3 text-xl font-semibold sm:text-2xl">Finish entering marks for 33 courses</h2>
                <p className="mt-2 max-w-xl text-[15px] text-navy-text">
                  61 of 94 marksheets are complete. CSN201 Data Structures and Algorithms is the one you were working on — 5 students still need marks.
                </p>
                <div className="mt-5 max-w-md">
                  <div className="mb-1.5 flex justify-between text-xs text-navy-text">
                    <span>Marksheets complete</span>
                    <span className="tabular font-semibold text-white">65%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-navy-3">
                    <div className="h-full rounded-full bg-white" style={{ width: '65%' }} />
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    onClick={() => onNavigate?.('marks')}
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-[15px] font-semibold text-navy transition-[background-color,transform] duration-150 ease-out hover:bg-primary-soft active:scale-[0.98]"
                  >
                    Continue Entering Marks for CSN201 <ArrowRight size={18} />
                  </button>
                  <button
                    onClick={() => onNavigate?.('courses')}
                    className="inline-flex h-11 items-center rounded-lg border border-navy-3 px-4 text-[15px] font-semibold text-white transition-colors hover:bg-navy-2"
                  >
                    See all unfinished marksheets
                  </button>
                </div>
              </section>

              {/* Workflow */}
              <Panel title="Results cycle for 2024/2025 · First Semester" description="Each step unlocks the next. You can always go back and correct earlier steps.">
                <ol className="relative">
                  {WORKFLOW.map((w, i) => {
                    const last = i === WORKFLOW.length - 1
                    return (
                      <li key={w.title} className="relative flex gap-4 pb-5 last:pb-0">
                        {!last && <span className={`absolute left-[15px] top-8 h-[calc(100%-24px)] w-0.5 ${w.state === 'done' ? 'bg-success' : 'bg-line'}`} />}
                        <span
                          className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold ${
                            w.state === 'done'
                              ? 'border-success bg-success text-white'
                              : w.state === 'current'
                              ? 'border-primary bg-surface text-primary'
                              : w.state === 'partial'
                              ? 'border-warning-strong bg-warning-soft text-warning'
                              : 'border-line-strong bg-surface text-subtle'
                          }`}
                        >
                          {w.state === 'done' ? <Check size={16} strokeWidth={3} /> : i + 1}
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col gap-1 pt-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                          <div className="min-w-0">
                            <div className={`font-semibold ${w.state === 'todo' ? 'text-muted' : 'text-ink'}`}>{w.title}</div>
                            <div className="text-sm text-muted">{w.detail}</div>
                          </div>
                          <div className="shrink-0">
                            {w.state === 'done' && <Badge tone="success">Done</Badge>}
                            {w.state === 'current' && (
                              <Button size="sm" onClick={() => onNavigate?.(w.go as NavKey)}>
                                {w.action}
                              </Button>
                            )}
                            {w.state === 'partial' && (
                              <Button size="sm" variant="secondary" onClick={() => onNavigate?.(w.go as NavKey)}>
                                {w.action}
                              </Button>
                            )}
                            {w.state === 'todo' && <span className="text-xs text-subtle">Waiting for earlier steps</span>}
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ol>
              </Panel>
            </div>

            {/* Right column */}
            <div className="flex min-w-0 flex-col gap-6">
              <Panel
                title="Needs your attention"
                description="Unfinished work in this session"
                bodyClassName=""
              >
                <ul>
                  {attention.slice(0, 5).map((c) => (
                    <li key={c.code} className="border-b border-line last:border-b-0">
                      <button onClick={() => onNavigate?.('marks')} className="flex w-full items-start gap-3 px-5 py-3.5 text-left transition-colors hover:bg-canvas">
                        <span className="mt-0.5">
                          {c.status === 'Needs Attention' ? (
                            <AlertTriangle size={18} className="text-warning-strong" />
                          ) : c.status === 'Not Started' ? (
                            <Circle size={18} className="text-subtle" />
                          ) : (
                            <Clock size={18} className="text-primary" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold">
                            {c.code} <span className="font-normal text-muted">· {c.dept} L{c.level}</span>
                          </span>
                          <span className="block truncate text-sm text-muted">{c.title}</span>
                          <span className="mt-1 block text-xs text-muted">
                            {c.status === 'Needs Attention'
                              ? `${c.total - c.done} students have missing or invalid marks`
                              : c.status === 'Not Started'
                              ? 'No marks entered yet'
                              : `${c.done} of ${c.total} students have complete marks`}
                          </span>
                        </span>
                        <ArrowRight size={16} className="mt-1 shrink-0 text-subtle" />
                      </button>
                    </li>
                  ))}
                </ul>
              </Panel>

              <Panel title="Quick actions" bodyClassName="p-2">
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1">
                  {QUICK.map((q) => {
                    const Icon = q.icon
                    return (
                      <li key={q.label}>
                        <button onClick={() => onNavigate?.(q.go as NavKey)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-canvas">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                            <Icon size={18} />
                          </span>
                          <span className="min-w-0 flex-1 text-sm font-semibold">{q.label}</span>
                          <ArrowRight size={16} className="text-subtle" />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </Panel>
            </div>
          </div>
        )}
      </div>

      {/* First-time onboarding */}
      <Modal
        open={tour >= 0}
        onClose={() => setTour(-1)}
        title={tour >= 0 ? TOUR[tour].title : ''}
        width="max-w-xl"
        footer={
          <>
            <button onClick={() => setTour(-1)} className="mr-auto text-sm font-semibold text-muted hover:text-ink">Skip the tour</button>
            {tour > 0 && <Button variant="secondary" onClick={() => setTour(tour - 1)}>Back</Button>}
            {tour < TOUR.length - 1 ? (
              <Button onClick={() => setTour(tour + 1)}>Next</Button>
            ) : (
              <Button onClick={() => { setTour(-1); onNavigate?.('sessions') }}>Select an Academic Session</Button>
            )}
          </>
        }
      >
        {tour >= 0 && (
          <div>
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-primary">
              <Sparkles size={16} /> Getting started · {tour + 1} of {TOUR.length}
            </div>
            <div className="mb-5 flex gap-1.5">
              {TOUR.map((_, i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= tour ? 'bg-primary' : 'bg-line'}`} />
              ))}
            </div>
            <p className="text-[15px] leading-relaxed text-ink">{TOUR[tour].body}</p>
            <ul className="mt-4 space-y-2">
              {TOUR[tour].points.map((p) => (
                <li key={p} className="flex gap-2.5 text-sm text-muted">
                  <Check size={16} className="mt-0.5 shrink-0 text-success" /> {p}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Modal>
    </Shell>
  )
}

export const args = {
  state: 'default',
  greetingName: 'Mr. Megoze',
}

export const argTypes = {
  state: { control: 'select', options: ['default', 'first-time', 'empty-session'] },
  greetingName: { control: 'text' },
}

const WORKFLOW = [
  { title: 'Set up academic session', detail: '2024/2025 First Semester opened on 2 Oct 2024', state: 'done' },
  { title: 'Confirm student enrolment', detail: '612 students across 7 departments', state: 'done' },
  { title: 'Configure courses', detail: '94 courses with credits and lecturers assigned', state: 'done' },
  { title: 'Collect and enter marks', detail: '61 of 94 marksheets complete · 6 need attention', state: 'current', action: 'Enter Marks', go: 'marks' },
  { title: 'Review and validate results', detail: '4 departments submitted for review', state: 'partial', action: 'Review Results', go: 'results' },
  { title: 'Approve results', detail: 'Requires the Head of Department and Dean', state: 'todo' },
  { title: 'Generate transcripts and reports', detail: 'Available once results are approved', state: 'todo' },
  { title: 'Publish or distribute results', detail: 'Email, notice board or student portal', state: 'todo' },
]

const QUICK = [
  { label: 'Start a New Academic Session', icon: CalendarPlus, go: 'sessions' },
  { label: 'Register Students', icon: UserPlus, go: 'students' },
  { label: 'Import Students from Excel', icon: FileSpreadsheet, go: 'import' },
  { label: 'Enter Course Marks', icon: PencilLine, go: 'marks' },
  { label: 'Generate Transcripts', icon: FileText, go: 'transcript' },
  { label: 'Generate Departmental Reports', icon: BarChart3, go: 'reports' },
]

const TOUR = [
  {
    title: 'Welcome to Academic Results Manager',
    body: 'This application replaces your Excel workbooks with one safe place for marks, results and transcripts. It works through the results cycle one step at a time.',
    points: ['Your work saves automatically', 'Nothing is published without your confirmation', 'You can import your existing Excel files'],
  },
  {
    title: 'Start by selecting an academic session',
    body: 'The session and semester you are working in is always shown at the top of the screen. Everything you see — students, courses and marks — belongs to that session.',
    points: ['Click the session at the top to switch', 'Old sessions stay available for reports and transcripts'],
  },
  {
    title: 'Select a course to enter marks',
    body: 'Mark Entry looks like the spreadsheet you know. Choose a department and course, then type CA and examination marks. Totals and grades are calculated for you.',
    points: ['Paste marks straight from Excel', 'Marks outside the allowed range are highlighted', 'Undo your recent changes at any time'],
  },
  {
    title: 'Check, approve, then share',
    body: 'Before results can be approved, the application checks that every student has complete marks. Once approved, you can print transcripts, produce reports and send results.',
    points: ['Draft results are always clearly marked', 'Approval and publication ask for confirmation first'],
  },
]
