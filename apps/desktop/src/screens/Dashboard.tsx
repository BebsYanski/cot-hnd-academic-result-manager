import React, { useMemo } from 'react'
import {
  ArrowRight,
  BarChart3,
  CalendarRange,
  ClipboardCheck,
  FileSpreadsheet,
  PenLine,
  ShieldCheck,
  TriangleAlert,
  Users,
} from 'lucide-react'
import { Badge, Button, Hint, PageHeader, Panel, Progress, StatusBadge, TableWrap, Td, Th, toneForValue } from '../shared/ui'
import { courseViews, type CourseView } from '../shared/derive'
import { timeAgo, useStore } from '../shared/store'
import type { ResultStage } from '@srm/core'

const STAGES: { stage: ResultStage; label: string; blurb: string }[] = [
  { stage: 'Draft', label: 'Draft', blurb: 'All marks valid, not submitted' },
  { stage: 'Validation', label: 'Validation', blurb: 'Missing or invalid marks' },
  { stage: 'Review', label: 'Review', blurb: 'Submitted, awaiting approval' },
  { stage: 'Approved', label: 'Approval', blurb: 'Approved, not yet published' },
  { stage: 'Published', label: 'Publication', blurb: 'Visible in official reports' },
]

function StatCard({ label, value, sub, icon, tone = 'bg-primary-soft text-primary-dark' }: { label: string; value: string; sub: string; icon: React.ReactNode; tone?: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(13,28,46,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-muted">{label}</p>
          <p className="tnum mt-1.5 font-display text-[30px] font-semibold leading-9 text-ink">{value}</p>
        </div>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>{icon}</span>
      </div>
      <p className="mt-2 text-[13px] leading-5 text-ink-soft">{sub}</p>
    </div>
  )
}

export function Dashboard() {
  const { state, go, params } = useStore()
  const views = useMemo(() => courseViews(state), [state])

  const totals = useMemo(() => {
    const registered = views.reduce((s, v) => s + v.counts.registered, 0)
    const complete = views.reduce((s, v) => s + v.counts.complete, 0)
    const missing = views.reduce((s, v) => s + v.counts.missing, 0)
    const invalid = views.reduce((s, v) => s + v.counts.invalid, 0)
    const pendingApproval = views.filter((v) => v.wf.submitted && !v.wf.approved).length
    const published = views.filter((v) => v.wf.published).length
    return { registered, complete, missing, invalid, pendingApproval, published }
  }, [views])

  const stageCounts = useMemo(() => {
    const counts: Record<ResultStage, number> = { Draft: 0, Validation: 0, Review: 0, Approved: 0, Published: 0 }
    for (const v of views) counts[v.stage] += 1
    return counts
  }, [views])

  const attention = useMemo(() => {
    const rank: Record<string, number> = { 'Needs Attention': 0, 'In Progress': 1, 'Submitted for Review': 2, 'Not Started': 3, Completed: 4, Approved: 5 }
    return views
      .filter((v) => v.status !== 'Approved')
      .sort((a, b) => (rank[a.status] ?? 9) - (rank[b.status] ?? 9))
      .slice(0, 5)
  }, [views])

  const primaryTarget = views.find((v) => v.status === 'Needs Attention' && !v.locked) ?? views.find((v) => !v.locked) ?? views[0]

  const enterCourse = (v: CourseView) => {
    if (v.locked) go('results', { courseCode: v.course.code })
    else go('mark-entry', { courseCode: v.course.code })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back`}
        description={`${state.activeSession.semester} ${state.activeSession.year} · ${state.settings.institution}. Here is where results stand today.`}
        actions={
          <>
            <Button icon={<FileSpreadsheet className="h-4 w-4" />} onClick={() => go('import-export')}>
              Import from Excel
            </Button>
            {primaryTarget && (
              <Button variant="primary" icon={<PenLine className="h-4 w-4" />} onClick={() => enterCourse(primaryTarget)}>
                Continue mark entry
              </Button>
            )}
          </>
        }
      />

      {params.studentId && (
        <Hint tone="info">
          Opened transcript for <strong>{params.studentId}</strong>.{' '}
          <button type="button" className="font-semibold underline" onClick={() => go('results', { studentId: params.studentId })}>
            Go to transcript preview
          </button>
        </Hint>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Registered students" value={String(state.students.length)} sub={`${state.departments.length} departments · demo register`} icon={<Users className="h-5 w-5" />} />
        <StatCard
          label="Marks entered"
          value={`${totals.complete}/${totals.registered}`}
          sub={`${totals.missing} missing · ${totals.invalid} invalid across ${views.filter((v) => v.counts.registered > 0).length} marksheets`}
          icon={<PenLine className="h-5 w-5" />}
          tone="bg-primary-soft text-primary-dark"
        />
        <StatCard
          label="Awaiting approval"
          value={String(totals.pendingApproval)}
          sub={totals.pendingApproval > 0 ? 'Submitted marksheets need an approval decision.' : 'No submitted marksheets are waiting.'}
          icon={<ShieldCheck className="h-5 w-5" />}
          tone={totals.pendingApproval > 0 ? 'bg-warning-soft text-warning-dark' : 'bg-success-soft text-success-dark'}
        />
        <StatCard
          label="Published courses"
          value={`${totals.published}/${views.length}`}
          sub="Only approved and published results feed transcripts and reports."
          icon={<ClipboardCheck className="h-5 w-5" />}
          tone="bg-success-soft text-success-dark"
        />
      </div>

      {totals.missing + totals.invalid > 0 && (
        <Hint tone="warning">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>{totals.missing + totals.invalid} mark rows need attention</strong> before every marksheet can be submitted. Blank marks are never treated as zero.
            </span>
            <button
              type="button"
              className="font-semibold underline"
              onClick={() => go('mark-entry', primaryTarget ? { courseCode: primaryTarget.course.code } : {})}
            >
              Open Mark Entry
            </button>
          </div>
        </Hint>
      )}

      {/* Workflow pipeline */}
      <Panel title="Result lifecycle" description="Every course moves through these five stages. Stages are derived from the marks and approvals — they cannot be skipped.">
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {STAGES.map((s, i) => (
            <li key={s.stage} className="relative rounded-xl border border-line bg-sunken p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy text-[11px] font-semibold text-white">{i + 1}</span>
                <Badge tone={toneForValue(s.stage)} className="tnum">
                  {stageCounts[s.stage]} {stageCounts[s.stage] === 1 ? 'course' : 'courses'}
                </Badge>
              </div>
              <p className="mt-3 font-display text-[17px] font-semibold text-ink">{s.label}</p>
              <p className="mt-0.5 text-xs leading-5 text-muted">{s.blurb}</p>
              {i < STAGES.length - 1 && (
                <ArrowRight className="absolute -right-[11px] top-1/2 z-10 hidden h-4 w-4 -translate-y-1/2 rounded-full bg-surface text-muted lg:block" aria-hidden />
              )}
            </li>
          ))}
        </ol>
      </Panel>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel
          className="xl:col-span-2"
          padded={false}
          title="Courses needing attention"
          description="Ordered by urgency. Open a course to fix marks or continue the approval workflow."
          actions={
            <Button size="sm" onClick={() => go('courses')} icon={<ArrowRight className="h-3.5 w-3.5" />}>
              All courses
            </Button>
          }
        >
          <TableWrap className="rounded-none border-0">
            <table className="w-full min-w-[760px] border-collapse">
              <thead>
                <tr>
                  <Th>Course</Th>
                  <Th>Department</Th>
                  <Th align="right">Entered</Th>
                  <Th>Progress</Th>
                  <Th>Status</Th>
                  <Th align="right">Action</Th>
                </tr>
              </thead>
              <tbody>
                {attention.map((v) => {
                  const pct = v.counts.registered > 0 ? v.counts.complete / v.counts.registered : 0
                  return (
                    <tr key={v.course.code} className="hover:bg-sunken/60">
                      <Td>
                        <p className="font-mono text-[13px] font-semibold text-ink">{v.course.code}</p>
                        <p className="mt-0.5 text-[13px] text-ink-soft">{v.course.title}</p>
                      </Td>
                      <Td>
                        <span className="text-[13px] text-ink-soft">
                          {v.course.dept} · Level {v.course.level}
                        </span>
                      </Td>
                      <Td align="right" className="tnum text-[13px]">
                        {v.counts.complete}/{v.counts.registered}
                      </Td>
                      <Td className="w-40">
                        <Progress value={pct} tone={v.counts.invalid > 0 ? 'danger' : v.counts.missing > 0 ? 'warning' : 'success'} />
                        <p className="mt-1 text-[11px] text-muted">
                          {v.counts.missing} missing · {v.counts.invalid} invalid
                        </p>
                      </Td>
                      <Td>
                        <StatusBadge status={v.status} />
                      </Td>
                      <Td align="right">
                        <Button size="sm" variant={v.status === 'Needs Attention' ? 'primary' : 'secondary'} onClick={() => enterCourse(v)}>
                          {v.locked ? 'Review' : 'Open'}
                        </Button>
                      </Td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </TableWrap>
        </Panel>

        <div className="space-y-6">
          <Panel title="Recent activity" description="Every save, import and approval is recorded with actor and time.">
            <ol className="space-y-3.5">
              {state.activity.slice(0, 6).map((a) => (
                <li key={a.id} className="flex gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-[13px] leading-5 text-ink">
                      <span className="font-semibold">{a.who}</span> {a.what}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">{timeAgo(a.at)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>

          <Panel title="Quick actions">
            <div className="grid grid-cols-1 gap-2.5">
              <QuickAction icon={<PenLine className="h-4 w-4" />} title="Enter marks" desc="CA & exam with auto totals and GPA" onClick={() => go('mark-entry')} />
              <QuickAction icon={<ShieldCheck className="h-4 w-4" />} title="Review & approve results" desc="Submit, approve and publish marksheets" onClick={() => go('results')} />
              <QuickAction icon={<FileSpreadsheet className="h-4 w-4" />} title="Import from Excel" desc="Guided column mapping and error checks" onClick={() => go('import-export')} />
              <QuickAction icon={<BarChart3 className="h-4 w-4" />} title="Open reports" desc="Statistics from approved results only" onClick={() => go('reports')} />
              <QuickAction icon={<CalendarRange className="h-4 w-4" />} title="Academic sessions" desc={`Current: ${state.activeSession.year}`} onClick={() => go('sessions')} />
            </div>
          </Panel>
        </div>
      </div>

      <Hint tone="neutral">
        <TriangleAlert className="mr-1 inline h-3.5 w-3.5" /> This workspace contains <strong>fictional demonstration data only</strong>. It is a prototype of the Academic Results Manager for the University of Buea College of Technology HND programme.
      </Hint>
    </div>
  )
}

function QuickAction({ icon, title, desc, onClick }: { icon: React.ReactNode; title: string; desc: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 rounded-lg border border-line bg-sunken/60 px-3 py-2.5 text-left transition-colors hover:border-primary-line hover:bg-primary-soft/40"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface text-navy ring-1 ring-line">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-semibold text-ink">{title}</span>
        <span className="block text-xs text-muted">{desc}</span>
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
    </button>
  )
}
