import React, { useEffect, useState } from 'react'
import { Download, FileText, ShieldCheck, AlertTriangle, Info } from 'lucide-react'
import { AppShell, type NavKey } from '../shared/arm/AppShell'
import { Button, Badge, SelectField, Panel } from '../shared/arm/ui'
import { SESSION } from '../shared/arm/data'

type Props = Partial<typeof args> & { onNavigate?: (key: NavKey) => void }

export default function Reports(props: Props) {
  const { tab: initialTab, includeDraft, onNavigate } = { ...args, ...props }
  const [tab, setTab] = useState(initialTab)
  useEffect(() => setTab(initialTab), [initialTab])

  const totalGraded = GRADES.reduce((s, g) => s + g.count, 0)
  const fail = GRADES.find((g) => g.grade === 'F')!.count
  const pass = totalGraded - fail
  const maxGrade = Math.max(...GRADES.map((g) => g.count))

  return (
    <AppShell active="reports" onNavigate={onNavigate}>
      <div className="mx-auto flex max-w-[1240px] flex-col gap-6 p-4 md:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Reports & Statistics</h1>
            <p className="mt-1 text-[15px] text-muted">How students performed, by course, department and level.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button icon={<Download className="h-4 w-4" />}>Export to Excel</Button>
            <Button variant="primary" icon={<FileText className="h-4 w-4" />}>Download PDF Report</Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <SelectField label="Session" value={SESSION.year} options={['2024/2025', '2023/2024']} />
          <SelectField label="Semester" value="First Semester" options={['First Semester', 'Second Semester']} />
          <SelectField label="Department" value="All departments" options={['All departments', 'AMS', 'BOW', 'CSN', 'EPS', 'FSD', 'SWE', 'TEL']} />
          <SelectField label="Level" value="All levels" options={['All levels', '200', '300', '400']} />
        </div>

        {/* Data trust banner */}
        {includeDraft ? (
          <div className="flex items-start gap-3 rounded-xl border border-warning-line bg-warning-soft px-5 py-4 text-sm">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
            <p className="text-ink-soft">
              <span className="font-semibold text-ink">Provisional figures.</span> These include draft results from BOW and TEL that are not yet approved. Exported reports will be marked PROVISIONAL.
            </p>
          </div>
        ) : (
          <div className="flex items-start gap-3 rounded-xl border border-success-line bg-success-soft px-5 py-4 text-sm">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" />
            <p className="text-ink-soft">
              <span className="font-semibold text-ink">Approved results only.</span> {totalGraded} of 506 students are included. BOW and TEL are left out until their results are approved.
            </p>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 border-b border-line" role="tablist">
          {[
            { k: 'overview', l: 'Overview' },
            { k: 'courses', l: 'By course' },
            { k: 'departments', l: 'By department & level' },
          ].map((t) => (
            <button
              key={t.k}
              role="tab"
              aria-selected={tab === t.k}
              onClick={() => setTab(t.k)}
              className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition-colors duration-150 ${
                tab === t.k ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {t.l}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
              {/* Hero: pass rate */}
              <Panel className="flex flex-col gap-6 p-6">
                <div>
                  <h2 className="text-sm font-medium text-muted">Overall pass rate</h2>
                  <p className="mt-1 text-5xl font-semibold tracking-tight tabular">{((pass / totalGraded) * 100).toFixed(1)}%</p>
                  <p className="mt-1 text-sm text-ink-soft">Up 2.4 points on the 2023/2024 First Semester</p>
                </div>
                <div className="flex items-center gap-6">
                  <Donut pass={pass} fail={fail} />
                  <dl className="flex flex-col gap-3 text-sm">
                    <div className="flex items-center gap-2.5">
                      <span className="h-3 w-3 rounded-sm bg-success" />
                      <dt className="text-muted">Passed</dt>
                      <dd className="font-semibold tabular">{pass} ({((pass / totalGraded) * 100).toFixed(1)}%)</dd>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="h-3 w-3 rounded-sm bg-danger" />
                      <dt className="text-muted">Failed</dt>
                      <dd className="font-semibold tabular">{fail} ({((fail / totalGraded) * 100).toFixed(1)}%)</dd>
                    </div>
                  </dl>
                </div>
                <dl className="grid grid-cols-3 gap-4 border-t border-line pt-5 text-sm">
                  <div><dt className="text-muted">Students</dt><dd className="text-lg font-semibold tabular">506</dd></div>
                  <div><dt className="text-muted">Complete results</dt><dd className="text-lg font-semibold tabular">{totalGraded}</dd></div>
                  <div><dt className="text-muted">Average mark</dt><dd className="text-lg font-semibold tabular">58.6</dd></div>
                </dl>
              </Panel>

              {/* Grade distribution */}
              <Panel className="p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-semibold">Grade distribution</h2>
                  <span className="text-[13px] text-muted">Number of students per grade</span>
                </div>
                <div className="mt-6 flex h-64 items-end gap-2 sm:gap-4" role="img" aria-label="Grade distribution bar chart">
                  {GRADES.map((g) => (
                    <div key={g.grade} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                      <span className="text-sm font-semibold tabular">{g.count}</span>
                      <div
                        className={`w-full max-w-[56px] rounded-t-md ${g.grade === 'F' ? 'bg-danger' : 'bg-primary'}`}
                        style={{ height: `${(g.count / maxGrade) * 100}%`, opacity: g.grade === 'F' ? 1 : 0.55 + (g.count / maxGrade) * 0.45 }}
                      />
                      <span className="text-sm font-medium text-ink-soft">{g.grade}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-4 flex items-center gap-2 text-[13px] text-muted">
                  <Info className="h-4 w-4" /> Most students scored a B (60–69). 15.5% scored below 40.
                </p>
              </Panel>
            </div>

            <Panel className="p-6">
              <h2 className="font-semibold">Pass rate by department</h2>
              <ul className="mt-5 flex flex-col gap-3">
                {DEPTS.map((d) => (
                  <li key={d.code} className="grid grid-cols-[52px_minmax(0,1fr)_72px] items-center gap-3 text-sm sm:grid-cols-[52px_minmax(0,1fr)_120px_72px]">
                    <span className="font-semibold">{d.code}</span>
                    <div className="h-6 overflow-hidden rounded bg-sunken">
                      {d.approved || includeDraft ? (
                        <div className={`h-full rounded ${d.approved ? 'bg-primary' : 'bg-primary/40'}`} style={{ width: `${d.pass}%` }} />
                      ) : (
                        <div className="flex h-full items-center px-2 text-[12px] text-muted">Waiting for approval</div>
                      )}
                    </div>
                    <span className="hidden text-[13px] text-muted sm:block">{d.students} students</span>
                    <span className="text-right font-semibold tabular">{d.approved || includeDraft ? `${d.pass}%` : '—'}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </>
        )}

        {tab === 'courses' && (
          <Panel className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-sm">
                <thead className="bg-sunken text-left text-[13px] text-ink-soft">
                  <tr className="border-b border-line">
                    <th className="px-5 py-3 font-medium">Course</th>
                    <th className="px-3 py-3 font-medium">Instructor</th>
                    <th className="px-3 py-3 text-right font-medium">Students</th>
                    <th className="px-3 py-3 text-right font-medium">Passed</th>
                    <th className="px-3 py-3 text-right font-medium">Failed</th>
                    <th className="px-3 py-3 text-right font-medium">Pass rate</th>
                    <th className="px-5 py-3 font-medium">Grade spread</th>
                  </tr>
                </thead>
                <tbody>
                  {COURSE_STATS.map((c) => (
                    <tr key={c.code} className="border-b border-line last:border-0">
                      <td className="px-5 py-3">
                        <p className="font-semibold tabular">{c.code}</p>
                        <p className="text-[13px] text-muted">{c.title}</p>
                      </td>
                      <td className="px-3 py-3 text-ink-soft">{c.instructor}</td>
                      <td className="px-3 py-3 text-right tabular">{c.n}</td>
                      <td className="px-3 py-3 text-right tabular">{c.pass}</td>
                      <td className={`px-3 py-3 text-right tabular ${c.n - c.pass > 8 ? 'font-semibold text-danger' : ''}`}>{c.n - c.pass}</td>
                      <td className="px-3 py-3 text-right font-semibold tabular">{Math.round((c.pass / c.n) * 100)}%</td>
                      <td className="px-5 py-3">
                        <div className="flex h-4 w-48 overflow-hidden rounded" title="A to F, left to right">
                          {c.spread.map((v, i) => (
                            <span key={i} className={i === 7 ? 'bg-danger' : 'bg-primary'} style={{ width: `${(v / c.n) * 100}%`, opacity: i === 7 ? 1 : 1 - i * 0.11 }} />
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        )}

        {tab === 'departments' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Panel className="p-6">
              <h2 className="font-semibold">Pass rate by level</h2>
              <Bars rows={[{ l: 'Level 200', v: 87 }, { l: 'Level 300', v: 84 }, { l: 'Level 400', v: 82 }]} />
            </Panel>
            <Panel className="p-6">
              <h2 className="font-semibold">Pass rate by semester</h2>
              <Bars rows={[{ l: '2023/24 · First', v: 80 }, { l: '2023/24 · Second', v: 82 }, { l: '2024/25 · First', v: 85 }]} />
            </Panel>
            <Panel className="overflow-hidden lg:col-span-2">
              <table className="w-full text-sm">
                <thead className="bg-sunken text-left text-[13px] text-ink-soft">
                  <tr className="border-b border-line">
                    <th className="px-5 py-3 font-medium">Department</th>
                    <th className="px-3 py-3 text-right font-medium">Students</th>
                    <th className="px-3 py-3 text-right font-medium">Pass rate</th>
                    <th className="px-5 py-3 font-medium">Results</th>
                  </tr>
                </thead>
                <tbody>
                  {DEPTS.map((d) => (
                    <tr key={d.code} className="border-b border-line last:border-0">
                      <td className="px-5 py-3"><span className="font-semibold">{d.code}</span> <span className="text-muted">· {d.name}</span></td>
                      <td className="px-3 py-3 text-right tabular">{d.students}</td>
                      <td className="px-3 py-3 text-right font-semibold tabular">{d.approved || includeDraft ? `${d.pass}%` : '—'}</td>
                      <td className="px-5 py-3">{d.approved ? <Badge tone="success">Approved</Badge> : <Badge tone="warning">Draft</Badge>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
          </div>
        )}
      </div>
    </AppShell>
  )
}

export const args = {
  tab: 'overview',
  includeDraft: false,
}

export const argTypes = {
  tab: { control: 'radio', options: ['overview', 'courses', 'departments'] },
  includeDraft: { control: 'boolean' },
}

const GRADES = [
  { grade: 'A', count: 46 },
  { grade: 'B+', count: 71 },
  { grade: 'B', count: 98 },
  { grade: 'C+', count: 52 },
  { grade: 'C', count: 44 },
  { grade: 'D+', count: 21 },
  { grade: 'D', count: 16 },
  { grade: 'F', count: 64 },
]

const DEPTS = [
  { code: 'AMS', name: 'Automotive Maintenance and Services', students: 64, pass: 81, approved: true },
  { code: 'BOW', name: 'Building and Works', students: 52, pass: 78, approved: false },
  { code: 'CSN', name: 'Computer Science and Network', students: 118, pass: 86, approved: true },
  { code: 'EPS', name: 'Electrical Power Systems', students: 87, pass: 88, approved: true },
  { code: 'FSD', name: 'Fashion and Style Design', students: 31, pass: 92, approved: true },
  { code: 'SWE', name: 'Software Engineering', students: 96, pass: 84, approved: true },
  { code: 'TEL', name: 'Telecommunications', students: 58, pass: 79, approved: false },
]

const COURSE_STATS = [
  { code: 'CSN 301', title: 'Computer Networks I', instructor: 'Dr. M. Tabe', n: 48, pass: 39, spread: [5, 8, 11, 6, 5, 2, 2, 9] },
  { code: 'CSN 303', title: 'Database Systems', instructor: 'Mr. K. Ebai', n: 48, pass: 44, spread: [7, 10, 12, 6, 5, 3, 1, 4] },
  { code: 'CSN 305', title: 'Operating Systems', instructor: 'Dr. R. Ngwa', n: 48, pass: 36, spread: [3, 6, 10, 7, 5, 3, 2, 12] },
  { code: 'EPS 301', title: 'Power System Analysis', instructor: 'Prof. A. Fomba', n: 34, pass: 31, spread: [6, 7, 8, 4, 3, 2, 1, 3] },
  { code: 'GEN 301', title: 'Entrepreneurship', instructor: 'Mrs. B. Fon', n: 48, pass: 47, spread: [12, 14, 11, 5, 3, 1, 1, 1] },
]

function Donut({ pass, fail }: { pass: number; fail: number }) {
  const r = 42
  const c = 2 * Math.PI * r
  const p = pass / (pass + fail)
  return (
    <svg viewBox="0 0 100 100" className="h-28 w-28 shrink-0 -rotate-90" role="img" aria-label={`${Math.round(p * 100)} percent passed`}>
      <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-danger)" strokeWidth="14" />
      <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-success)" strokeWidth="14" strokeDasharray={`${c * p} ${c}`} />
    </svg>
  )
}

function Bars({ rows }: { rows: { l: string; v: number }[] }) {
  return (
    <ul className="mt-5 flex flex-col gap-3">
      {rows.map((r) => (
        <li key={r.l} className="grid grid-cols-[130px_minmax(0,1fr)_48px] items-center gap-3 text-sm">
          <span className="text-ink-soft">{r.l}</span>
          <div className="h-6 overflow-hidden rounded bg-sunken">
            <div className="h-full rounded bg-primary" style={{ width: `${r.v}%` }} />
          </div>
          <span className="text-right font-semibold tabular">{r.v}%</span>
        </li>
      ))}
    </ul>
  )
}
