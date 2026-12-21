import React, { useMemo, useState } from 'react'
import { BarChart3, Download, Info, Lock } from 'lucide-react'
import { GRADE_SCALE, calculateGpa, evaluateMark, formatGpa, summariseCourse, type Grade } from '@srm/core'
import { Badge, Button, EmptyState, Hint, PageHeader, Panel, SelectField, StatusBadge, TableWrap, Td, Th } from '../shared/ui'
import { courseViews } from '../shared/derive'
import { downloadText, timestampForFile, toCsv } from '../shared/files'
import { useStore } from '../shared/store'

const GRADE_ORDER: Grade[] = ['A', 'B+', 'B', 'C+', 'C', 'D+', 'D', 'F']
const GRADE_COLORS: Record<Grade, string> = {
  A: 'bg-success',
  'B+': 'bg-success/80',
  B: 'bg-primary',
  'C+': 'bg-primary/75',
  C: 'bg-primary/55',
  'D+': 'bg-warning',
  D: 'bg-warning/75',
  F: 'bg-danger',
}

export function Reports() {
  const { state, go, notify } = useStore()
  const views = useMemo(() => courseViews(state), [state])
  const [dept, setDept] = useState('all')

  const approved = useMemo(() => views.filter((v) => v.wf.approved), [views])
  const excluded = useMemo(() => views.filter((v) => !v.wf.approved), [views])
  const inDept = useMemo(() => approved.filter((v) => dept === 'all' || v.course.dept === dept), [approved, dept])

  const report = useMemo(() => {
    const perCourse = inDept.map((v) => {
      const rows = v.marksheet.map((r) => {
        const ev = evaluateMark({ ca: r.ca, exam: r.exam })
        return { credits: v.course.credits, ca: r.ca, exam: r.exam, total: ev.status === 'complete' ? ev.total : null }
      })
      return { view: v, stats: summariseCourse(rows) }
    })

    const distribution: Record<Grade, number> = { A: 0, 'B+': 0, B: 0, 'C+': 0, C: 0, 'D+': 0, D: 0, F: 0 }
    let complete = 0
    let passed = 0
    let failed = 0
    let markSum = 0
    const studentIds = new Set<string>()
    for (const { view, stats } of perCourse) {
      complete += stats.complete
      passed += stats.passed
      failed += stats.failed
      if (stats.averageMark !== null) markSum += stats.averageMark * stats.complete
      for (const grade of GRADE_ORDER) distribution[grade] += stats.gradeDistribution[grade] ?? 0
      for (const r of view.marksheet) {
        const ev = evaluateMark({ ca: r.ca, exam: r.exam })
        if (ev.status === 'complete') studentIds.add(r.studentNumber)
      }
    }

    // Mean student GPA over approved courses in scope.
    const gpas: number[] = []
    for (const id of studentIds) {
      const lines: { credits: number; total: number | null }[] = []
      for (const { view } of perCourse) {
        const row = view.marksheet.find((r) => r.studentNumber === id)
        if (!row) continue
        const ev = evaluateMark({ ca: row.ca, exam: row.exam })
        lines.push({ credits: view.course.credits, total: ev.status === 'complete' ? ev.total : null })
      }
      const g = calculateGpa(lines).gpa
      if (g !== null) gpas.push(g)
    }

    return {
      perCourse,
      distribution,
      complete,
      passed,
      failed,
      passRate: complete > 0 ? passed / complete : null,
      averageMark: complete > 0 ? markSum / complete : null,
      students: studentIds.size,
      meanGpa: gpas.length > 0 ? gpas.reduce((s, g) => s + g, 0) / gpas.length : null,
    }
  }, [inDept])

  const publishedInScope = inDept.filter((v) => v.wf.published).length
  const maxBar = Math.max(1, ...GRADE_ORDER.map((g) => report.distribution[g]))

  const exportCsv = () => {
    const header = ['Course code', 'Course title', 'Department', 'Level', 'Credits', 'Registered', 'Complete', 'Passed', 'Failed', 'Pass rate %', 'Average mark', ...GRADE_ORDER]
    const rows = report.perCourse.map(({ view, stats }) => [
      view.course.code,
      view.course.title,
      view.course.dept,
      view.course.level,
      view.course.credits,
      stats.registered,
      stats.complete,
      stats.passed,
      stats.failed,
      stats.passRate === null ? '' : Math.round(stats.passRate * 100),
      stats.averageMark === null ? '' : stats.averageMark.toFixed(1),
      ...GRADE_ORDER.map((g) => stats.gradeDistribution[g] ?? 0),
    ])
    const csv = toCsv([
      ['Academic Results Manager — official report (approved results only)'],
      ['Institution', state.settings.institution],
      ['Session', `${state.activeSession.semester} ${state.activeSession.year}`],
      ['Department filter', dept === 'all' ? 'All departments' : dept],
      [`Generated ${new Date().toISOString()}`],
      [],
      header,
      ...rows,
    ])
    const filename = `approved-results-report-${dept === 'all' ? 'all' : dept}-${timestampForFile()}.csv`
    downloadText(filename, csv, 'text/csv;charset=utf-8')
    notify('success', 'Report exported', `${filename} was downloaded (${report.perCourse.length} approved course${report.perCourse.length === 1 ? '' : 's'}).`)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Statistics"
        description="Official figures calculated only from approved results. Courses that are not approved yet are excluded from every number on this page."
        actions={
          <Button icon={<Download className="h-4 w-4" />} onClick={exportCsv} disabled={report.perCourse.length === 0}>
            Export CSV
          </Button>
        }
      />

      <Hint tone="info">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>{approved.length} of {views.length} courses are approved.</strong>{' '}
            {excluded.length > 0 ? `${excluded.length} unapproved course${excluded.length === 1 ? ' is' : 's are'} excluded from these statistics.` : 'Every course is included in official statistics.'}{' '}
            {inDept.length > 0 && publishedInScope < inDept.length && (
              <span className="text-warning-dark">{inDept.length - publishedInScope} approved course{inDept.length - publishedInScope === 1 ? ' is' : 's are'} not published yet — check before sharing externally.</span>
            )}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium"><Lock className="h-3.5 w-3.5" /> Approved-only reporting</span>
        </div>
      </Hint>

      <Panel>
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <SelectField
            label="Department filter"
            value={dept}
            onChange={setDept}
            options={[{ value: 'all', label: 'All departments' }, ...state.departments.map((d) => ({ value: d.code, label: `${d.code} — ${d.shortName}` }))]}
            className="md:w-64"
          />
          <p className="text-xs text-muted md:text-right">
            Session {state.activeSession.semester} {state.activeSession.year} · {inDept.length} approved course{inDept.length === 1 ? '' : 's'} in scope
          </p>
        </div>
      </Panel>

      {report.perCourse.length === 0 ? (
        <EmptyState icon={<BarChart3 className="h-5 w-5" />} title="No approved results in this view">
          Reports appear here once at least one course in {dept === 'all' ? 'the workspace' : dept} has been approved. Go to Results & Transcripts to review and approve submitted marksheets.
          <div className="mt-4">
            <Button variant="primary" size="sm" onClick={() => go('results')}>Open Results & Transcripts</Button>
          </div>
        </EmptyState>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <ReportStat label="Approved courses" value={String(report.perCourse.length)} sub={`${publishedInScope} published`} />
            <ReportStat label="Students with results" value={String(report.students)} sub="At least one complete result" />
            <ReportStat label="Pass rate" value={report.passRate === null ? '—' : `${Math.round(report.passRate * 100)}%`} sub={`${report.passed} passed · ${report.failed} failed`} tone="success" />
            <ReportStat label="Average mark" value={report.averageMark === null ? '—' : report.averageMark.toFixed(1)} sub="Out of 100, complete rows only" />
            <ReportStat label="Mean GPA" value={formatGpa(report.meanGpa)} sub="Weighted per student, /4.0" tone="info" />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <Panel title="Grade distribution" description={`${report.complete} complete subject results across approved courses in scope.`}>
              <div className="space-y-3">
                {GRADE_ORDER.map((g) => {
                  const count = report.distribution[g]
                  const pct = report.complete > 0 ? Math.round((count / report.complete) * 100) : 0
                  return (
                    <div key={g} className="flex items-center gap-3">
                      <span className="w-8 shrink-0 font-mono text-[13px] font-semibold text-ink">{g}</span>
                      <div className="h-3 flex-1 overflow-hidden rounded-full bg-line">
                        <div className={`h-full rounded-full ${GRADE_COLORS[g]}`} style={{ width: `${(count / maxBar) * 100}%` }} />
                      </div>
                      <span className="tnum w-20 shrink-0 text-right text-xs text-ink-soft">
                        <strong className="text-ink">{count}</strong> · {pct}%
                      </span>
                    </div>
                  )
                })}
              </div>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3 text-[11px] text-muted">
                <span>A ≥ 80</span><span>B+ ≥ 70</span><span>B ≥ 60</span><span>C+ ≥ 55</span><span>C ≥ 50</span><span>D+ ≥ 45</span><span>D ≥ 40</span><span>F &lt; 40</span>
              </div>
            </Panel>

            <Panel className="xl:col-span-2" padded={false} title="Course performance" description="Approved courses only. Incomplete rows (if any) are counted as registered but excluded from pass rate and averages.">
              <TableWrap className="rounded-none border-0">
                <table className="w-full min-w-[820px] border-collapse">
                  <thead>
                    <tr>
                      <Th>Course</Th>
                      <Th>Dept / Level</Th>
                      <Th align="right">Complete</Th>
                      <Th align="right">Passed</Th>
                      <Th align="right">Failed</Th>
                      <Th align="right">Pass rate</Th>
                      <Th align="right">Average</Th>
                      <Th>Status</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.perCourse.map(({ view, stats }) => (
                      <tr key={view.course.code} className="hover:bg-sunken/60">
                        <Td>
                          <p className="font-mono text-[13px] font-semibold">{view.course.code}</p>
                          <p className="text-[12px] text-muted">{view.course.title}</p>
                        </Td>
                        <Td className="text-[13px]">{view.course.dept} · L{view.course.level}</Td>
                        <Td align="right" className="tnum">{stats.complete}/{stats.registered}</Td>
                        <Td align="right" className="tnum text-success-dark">{stats.passed}</Td>
                        <Td align="right" className="tnum text-danger-dark">{stats.failed}</Td>
                        <Td align="right" className="tnum font-semibold">{stats.passRate === null ? '—' : `${Math.round(stats.passRate * 100)}%`}</Td>
                        <Td align="right" className="tnum">{stats.averageMark === null ? '—' : stats.averageMark.toFixed(1)}</Td>
                        <Td>
                          <Badge tone={view.wf.published ? 'success' : 'info'}>{view.wf.published ? 'Published' : 'Approved'}</Badge>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableWrap>
            </Panel>
          </div>
        </>
      )}

      {excluded.length > 0 && (
        <Panel padded={false} title="Excluded from official statistics" description="These courses have not been approved. They will appear in reports automatically once approved.">
          <TableWrap className="rounded-none border-0">
            <table className="w-full min-w-[720px] border-collapse">
              <thead>
                <tr>
                  <Th>Course</Th>
                  <Th>Department</Th>
                  <Th>Entry status</Th>
                  <Th align="right">Marks complete</Th>
                  <Th align="right">Action</Th>
                </tr>
              </thead>
              <tbody>
                {excluded.map((v) => (
                  <tr key={v.course.code} className="hover:bg-sunken/60">
                    <Td>
                      <span className="font-mono text-[13px] font-semibold">{v.course.code}</span> <span className="text-[13px] text-ink-soft">{v.course.title}</span>
                    </Td>
                    <Td className="text-[13px]">{v.course.dept} · L{v.course.level}</Td>
                    <Td><StatusBadge status={v.status} /></Td>
                    <Td align="right" className="tnum text-[13px]">{v.counts.complete}/{v.counts.registered}</Td>
                    <Td align="right">
                      <Button size="sm" onClick={() => go('results', { courseCode: v.course.code })}>Open</Button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        </Panel>
      )}

      <p className="flex items-center gap-2 text-xs text-muted">
        <Info className="h-3.5 w-3.5" /> Percentages are rounded to whole numbers for display. CSV export contains the same approved-only figures with full column detail.
      </p>
    </div>
  )
}

function ReportStat({ label, value, sub, tone = 'neutral' }: { label: string; value: string; sub: string; tone?: 'neutral' | 'success' | 'info' }) {
  const valueTone = tone === 'success' ? 'text-success-dark' : tone === 'info' ? 'text-primary-dark' : 'text-ink'
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <p className="text-[13px] font-medium text-muted">{label}</p>
      <p className={`tnum mt-1.5 font-display text-[28px] font-semibold leading-8 ${valueTone}`}>{value}</p>
      <p className="mt-1 text-xs leading-4 text-ink-soft">{sub}</p>
    </div>
  )
}
