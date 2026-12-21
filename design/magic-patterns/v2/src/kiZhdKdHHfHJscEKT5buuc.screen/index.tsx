import React from 'react'
import {
  ArrowRight,
  Check,
  CalendarPlus,
  UserPlus,
  FileSpreadsheet,
  PenLine,
  FileText,
  BarChart3,
  AlertTriangle,
  Clock,
} from 'lucide-react'
import { AppShell, type NavKey } from '../shared/arm/AppShell'
import { Button, PageHeader, SelectField, Panel, Progress, StatusBadge } from '../shared/arm/ui'
import { COURSES, DEPARTMENTS, RECENT_ACTIVITY, SESSION } from '../shared/arm/data'

type Props = Partial<typeof args> & { onNavigate?: (key: NavKey) => void }

export default function Dashboard(props: Props) {
  const { state, department, level, onNavigate } = { ...args, ...props }
  const go = (k: NavKey) => onNavigate?.(k)

  const totalStudents = DEPARTMENTS.reduce((s, d) => s + d.students, 0)
  const sheetsDone = COURSES.filter((c) => ['Completed', 'Submitted for Review', 'Approved'].includes(c.status)).length
  const awaitingReview = COURSES.filter((c) => c.status === 'Submitted for Review').length
  const attention = COURSES.filter((c) => c.status === 'Needs Attention' || c.status === 'In Progress' || c.status === 'Not Started')
  const empty = state === 'new-session'
  const loading = state === 'loading'

  const stats = [
    { label: 'Total students', value: empty ? 0 : totalStudents, go: 'students' as NavKey },
    { label: 'Active departments', value: DEPARTMENTS.length, go: 'departments' as NavKey },
    { label: 'Courses', value: empty ? 0 : COURSES.length, go: 'courses' as NavKey },
    { label: 'Marksheets completed', value: empty ? '0' : `${sheetsDone} of ${COURSES.length}`, go: 'marks' as NavKey },
    { label: 'Results awaiting review', value: empty ? 0 : awaitingReview, go: 'results' as NavKey, warn: !empty && awaitingReview > 0 },
    { label: 'Results published', value: 0, go: 'communication' as NavKey },
  ]

  return (
    <AppShell active="dashboard" onNavigate={onNavigate}>
      <div className="mx-auto flex max-w-[1240px] flex-col gap-6 p-4 md:p-8">
        <PageHeader
          title="Good morning. Welcome back."
          description="Manage academic records, enter marks and generate results from one place."
        />

        {/* Context selector */}
        <Panel className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <SelectField label="Academic session" value={SESSION.year} options={['2024/2025', '2023/2024', '2022/2023']} />
          <SelectField label="Semester" value={SESSION.semester} options={['First Semester', 'Second Semester']} />
          <SelectField label="Level" value={level} options={['All levels', 'Level 200', 'Level 300', 'Level 400']} />
          <SelectField
            label="Department / speciality"
            value={department}
            options={['All departments', ...DEPARTMENTS.map((d) => `${d.code} – ${d.name}`)]}
          />
        </Panel>

        {/* Next step: the one thing that wins */}
        {empty ? (
          <Panel className="flex flex-col gap-5 border-primary-line bg-primary-soft p-6 md:flex-row md:items-center md:p-8">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-primary">Your next step</p>
              <h2 className="mt-1 text-xl font-semibold text-ink md:text-2xl">Set up the {SESSION.year} {SESSION.semester}</h2>
              <p className="mt-2 max-w-xl text-[15px] text-ink-soft">
                This session has no students or courses yet. You can copy the departments and courses from 2023/2024 — no marks or results will be copied.
              </p>
            </div>
            <Button variant="primary" size="lg" icon={<CalendarPlus className="h-5 w-5" />} onClick={() => go('sessions')}>
              Set Up This Session
            </Button>
          </Panel>
        ) : (
          <Panel className="overflow-hidden border-primary-line">
            <div className="flex flex-col gap-5 bg-primary-soft p-6 md:flex-row md:items-center md:p-7">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-primary">Your next step</p>
                <h2 className="mt-1 text-xl font-semibold text-ink md:text-2xl">Finish entering marks for CSN Level 300</h2>
                <p className="mt-2 text-[15px] text-ink-soft">
                  {attention.length} marksheets still need work before results can be reviewed. Start with CSN 301 — 6 students are missing marks.
                </p>
              </div>
              <Button variant="primary" size="lg" icon={<PenLine className="h-5 w-5" />} onClick={() => go('marks')}>
                Continue Entering Marks
              </Button>
            </div>
            <ul className="divide-y divide-line">
              {(loading ? [] : attention).map((c) => (
                <li key={c.code}>
                  <button
                    onClick={() => go('marks')}
                    className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 px-6 py-3.5 text-left hover:bg-sunken md:px-7"
                  >
                    <span className="w-20 shrink-0 text-sm font-semibold text-ink tabular">{c.code}</span>
                    <span className="min-w-0 flex-1 truncate text-sm text-ink-soft">{c.title}</span>
                    <span className="w-44 shrink-0 text-[13px] text-muted tabular">
                      {c.entered} of {c.students} students complete
                    </span>
                    <span className="w-40 shrink-0">
                      <StatusBadge status={c.status} />
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
                  </button>
                </li>
              ))}
              {loading &&
                [0, 1, 2].map((i) => (
                  <li key={i} className="flex items-center gap-4 px-7 py-4">
                    <span className="h-3 w-16 animate-pulse rounded bg-line" />
                    <span className="h-3 flex-1 animate-pulse rounded bg-line" />
                    <span className="h-3 w-24 animate-pulse rounded bg-line" />
                  </li>
                ))}
            </ul>
          </Panel>
        )}

        {/* Summary figures */}
        <Panel className="grid grid-cols-2 divide-line sm:grid-cols-3 xl:grid-cols-6 xl:divide-x">
          {stats.map((s) => (
            <button key={s.label} onClick={() => go(s.go)} className="flex flex-col gap-1 p-4 text-left hover:bg-sunken md:p-5">
              <span className="text-[13px] text-muted">{s.label}</span>
              {loading ? (
                <span className="mt-1 h-7 w-16 animate-pulse rounded bg-line" />
              ) : (
                <span className={`text-2xl font-semibold tabular ${s.warn ? 'text-warning' : 'text-ink'}`}>{s.value}</span>
              )}
            </button>
          ))}
        </Panel>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          {/* Workflow */}
          <Panel className="p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold">Results cycle for this semester</h2>
              <span className="text-sm text-muted">{empty ? 'Not started' : '3 of 8 steps done'}</span>
            </div>
            <ol className="mt-5 flex flex-col">
              {WORKFLOW.map((step, i) => {
                const status = empty ? (i === 0 ? 'current' : 'todo') : step.status
                return (
                  <li key={step.title} className="relative flex gap-4 pb-5 last:pb-0">
                    {i < WORKFLOW.length - 1 && (
                      <span className={`absolute left-[13px] top-7 bottom-0 w-px ${status === 'done' ? 'bg-success' : 'bg-line'}`} aria-hidden />
                    )}
                    <span
                      className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular ${
                        status === 'done'
                          ? 'border-success bg-success text-white'
                          : status === 'current'
                            ? 'border-primary bg-surface text-primary ring-4 ring-primary-soft'
                            : 'border-line-strong bg-surface text-muted'
                      }`}
                    >
                      {status === 'done' ? <Check className="h-4 w-4" /> : i + 1}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-4 gap-y-1 pt-0.5">
                      <div className="min-w-0">
                        <p className={`text-sm font-medium ${status === 'todo' ? 'text-muted' : 'text-ink'}`}>{step.title}</p>
                        <p className="text-[13px] text-muted">{empty && i > 0 ? 'Waiting for earlier steps' : step.detail}</p>
                      </div>
                      {status === 'current' && (
                        <button onClick={() => go(empty ? 'sessions' : step.go)} className="flex items-center gap-1 whitespace-nowrap text-sm font-medium text-primary hover:underline">
                          {empty ? 'Set up session' : step.action} <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          </Panel>

          <div className="flex flex-col gap-6">
            {/* Quick actions */}
            <Panel className="p-6">
              <h2 className="text-lg font-semibold">Quick actions</h2>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {QUICK.map((q) => {
                  const Icon = q.icon
                  return (
                    <button
                      key={q.label}
                      onClick={() => go(q.go)}
                      className="flex items-center gap-3 rounded-lg border border-line px-3.5 py-3 text-left text-sm font-medium text-ink hover:border-primary-line hover:bg-primary-soft"
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0 text-primary" />
                      <span className="min-w-0">{q.label}</span>
                    </button>
                  )
                })}
              </div>
            </Panel>

            {/* Recent activity */}
            <Panel className="p-6">
              <h2 className="text-lg font-semibold">Recent activity</h2>
              <ul className="mt-4 flex flex-col gap-3.5">
                {(empty ? [] : RECENT_ACTIVITY).map((a) => (
                  <li key={a.what} className="flex gap-3 text-sm">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                    <div className="min-w-0">
                      <p className="text-ink-soft">
                        <span className="font-medium text-ink">{a.who}</span> {a.what}
                      </p>
                      <p className="text-[13px] text-muted">{a.when}</p>
                    </div>
                  </li>
                ))}
                {empty && <p className="text-sm text-muted">Nothing yet. Your saved work will appear here.</p>}
              </ul>
              {!empty && (
                <div className="mt-5 flex items-start gap-2.5 rounded-lg bg-warning-soft px-3.5 py-3 text-sm text-ink-soft">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                  <span>
                    CSN 307 has 3 marks outside the allowed range.{' '}
                    <button onClick={() => go('marks')} className="font-medium text-warning underline">Fix now</button>
                  </span>
                </div>
              )}
            </Panel>
          </div>
        </div>
      </div>
    </AppShell>
  )
}

export const args = {
  state: 'default',
  level: 'Level 300',
  department: 'All departments',
}

export const argTypes = {
  state: { control: 'radio', options: ['default', 'new-session', 'loading'] },
  level: { control: 'select', options: ['All levels', 'Level 200', 'Level 300', 'Level 400'] },
}

const WORKFLOW: { title: string; detail: string; status: 'done' | 'current' | 'todo'; action: string; go: NavKey }[] = [
  { title: 'Set up academic session', detail: 'Completed 3 Feb by you', status: 'done', action: '', go: 'sessions' },
  { title: 'Confirm student enrolment', detail: '506 students across 7 departments', status: 'done', action: '', go: 'students' },
  { title: 'Configure courses', detail: '126 courses with credits and mark limits', status: 'done', action: '', go: 'courses' },
  { title: 'Collect and enter marks', detail: '4 of 8 marksheets complete for Level 300', status: 'current', action: 'Enter marks', go: 'marks' },
  { title: 'Review and validate results', detail: 'Opens when all marks are entered', status: 'todo', action: 'Review', go: 'results' },
  { title: 'Approve results', detail: 'Head of department signs off', status: 'todo', action: 'Approve', go: 'results' },
  { title: 'Generate transcripts and reports', detail: 'PDF transcripts and departmental reports', status: 'todo', action: 'Generate', go: 'results' },
  { title: 'Publish or distribute results', detail: 'Portal, email or printed copies', status: 'todo', action: 'Publish', go: 'communication' },
]

const QUICK: { label: string; icon: React.ElementType; go: NavKey }[] = [
  { label: 'Start a New Academic Session', icon: CalendarPlus, go: 'sessions' },
  { label: 'Register Students', icon: UserPlus, go: 'students' },
  { label: 'Import Students from Excel', icon: FileSpreadsheet, go: 'import' },
  { label: 'Enter Course Marks', icon: PenLine, go: 'marks' },
  { label: 'Generate Transcripts', icon: FileText, go: 'results' },
  { label: 'Generate Departmental Reports', icon: BarChart3, go: 'reports' },
]
