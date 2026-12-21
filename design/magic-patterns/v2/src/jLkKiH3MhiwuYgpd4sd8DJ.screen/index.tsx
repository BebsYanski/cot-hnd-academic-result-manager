import React, { useEffect, useState } from 'react'
import { CalendarPlus, FolderOpen, BarChart3, Lock, CheckCircle2, ShieldCheck, Copy } from 'lucide-react'
import { AppShell, type NavKey } from '../shared/arm/AppShell'
import { Button, Badge, PageHeader, Panel, SelectField, Hint, type Tone } from '../shared/arm/ui'
import { Dialog } from '../shared/arm/Dialog'

type Props = Partial<typeof args> & { onNavigate?: (key: NavKey) => void }

export default function AcademicSessions(props: Props) {
  const { showNewSession, onNavigate } = { ...args, ...props }
  const [open, setOpen] = useState(showNewSession)
  const [copyDepts, setCopyDepts] = useState(true)
  const [copyCourses, setCopyCourses] = useState(true)
  useEffect(() => setOpen(showNewSession), [showNewSession])

  const current = SESSIONS[0]

  return (
    <AppShell active="sessions" onNavigate={onNavigate}>
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 p-4 md:p-8">
        <PageHeader
          title="Academic Sessions"
          description="Each session holds its own students, courses and results. Older sessions stay available for review and reports."
          actions={
            <Button variant="primary" icon={<CalendarPlus className="h-4 w-4" />} onClick={() => setOpen(true)}>
              Start a New Academic Session
            </Button>
          }
        />

        {/* Current session */}
        <Panel className="overflow-hidden border-primary-line">
          <div className="flex flex-col gap-5 p-6 md:flex-row md:items-center">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="info">You are working in this session</Badge>
              </div>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">{current.year} · {current.semester}</h2>
              <p className="mt-1 text-sm text-muted">Started 3 Feb 2025 by J. Megoze</p>
            </div>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:grid-cols-4">
              <Stat k="Departments" v="7" />
              <Stat k="Levels" v="200 – 400" />
              <Stat k="Students" v="506" />
              <Stat k="Courses" v="126" />
            </dl>
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-line bg-sunken px-6 py-3.5 text-sm">
            <span className="text-ink-soft">Results:</span>
            <Badge tone="success">5 departments approved</Badge>
            <Badge tone="warning">2 still in draft</Badge>
            <button onClick={() => onNavigate?.('results')} className="ml-auto font-medium text-primary hover:underline">
              Go to results
            </button>
          </div>
        </Panel>

        {/* All sessions */}
        <Panel className="overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-semibold">All sessions</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="bg-sunken text-left text-[13px] text-ink-soft">
                <tr className="border-b border-line">
                  <th className="px-5 py-3 font-medium">Session</th>
                  <th className="px-3 py-3 font-medium">Semester</th>
                  <th className="px-3 py-3 text-right font-medium">Students</th>
                  <th className="px-3 py-3 text-right font-medium">Courses</th>
                  <th className="px-3 py-3 font-medium">Results</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {SESSIONS.map((s, i) => (
                  <tr key={s.year + s.semester} className="border-b border-line last:border-0">
                    <td className="px-5 py-3.5 font-semibold tabular">{s.year}</td>
                    <td className="px-3 py-3.5 text-ink-soft">{s.semester}</td>
                    <td className="px-3 py-3.5 text-right tabular">{s.students}</td>
                    <td className="px-3 py-3.5 text-right tabular">{s.courses}</td>
                    <td className="px-3 py-3.5 text-ink-soft">{s.results}</td>
                    <td className="px-3 py-3.5">
                      <Badge tone={s.tone}>{s.status}</Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        {i === 0 ? (
                          <span className="flex items-center gap-1.5 text-[13px] text-primary"><CheckCircle2 className="h-4 w-4" /> Open now</span>
                        ) : (
                          <>
                            <Button size="sm" variant="ghost" icon={<BarChart3 className="h-4 w-4" />} onClick={() => onNavigate?.('reports')}>Reports</Button>
                            <Button size="sm" icon={<FolderOpen className="h-4 w-4" />}>Open for Review</Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="flex items-center gap-2 border-t border-line px-5 py-3 text-[13px] text-muted">
            <Lock className="h-3.5 w-3.5" /> Closed sessions open read-only, so historical results can't be changed by accident.
          </p>
        </Panel>
      </div>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Start a new academic session"
        description="Set the year and semester. You can reuse the structure of an earlier session to save time."
        width="max-w-xl"
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="primary" icon={<CalendarPlus className="h-4 w-4" />} onClick={() => setOpen(false)}>Create Session</Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <SelectField label="Academic year" value="2024/2025" options={['2024/2025', '2025/2026']} />
            <SelectField label="Semester" value="Second Semester" options={['First Semester', 'Second Semester']} />
          </div>
          <div className="flex flex-col gap-3 rounded-lg border border-line p-4">
            <div className="flex items-center gap-2">
              <Copy className="h-4 w-4 text-primary" />
              <p className="text-sm font-semibold">Reuse structure from an earlier session</p>
            </div>
            <SelectField label="Copy from" value="2024/2025 · First Semester" options={SESSIONS.map((s) => `${s.year} · ${s.semester}`)} />
            <Check label="Departments and levels" sub="7 departments, levels 200–400" checked={copyDepts} onChange={setCopyDepts} />
            <Check label="Courses, credits and mark limits" sub="126 courses — you can edit them afterwards" checked={copyCourses} onChange={setCopyCourses} />
            <div className="flex items-start gap-3 rounded-md bg-sunken px-3 py-2.5 text-sm">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              <span className="text-ink-soft">
                <span className="font-medium text-ink">Marks and results are never copied.</span> The new session starts with empty marksheets, and the earlier session stays exactly as it is.
              </span>
            </div>
          </div>
          <Hint>Students are added in the next step: carry over continuing students, or import a new list from Excel.</Hint>
        </div>
      </Dialog>
    </AppShell>
  )
}

export const args = {
  showNewSession: false,
}

export const argTypes = {
  showNewSession: { control: 'boolean' },
}

const SESSIONS: { year: string; semester: string; students: number; courses: number; results: string; status: string; tone: Tone }[] = [
  { year: '2024/2025', semester: 'First Semester', students: 506, courses: 126, results: '5 of 7 approved', status: 'Current', tone: 'info' },
  { year: '2023/2024', semester: 'Second Semester', students: 471, courses: 119, results: 'All published', status: 'Closed', tone: 'neutral' },
  { year: '2023/2024', semester: 'First Semester', students: 478, courses: 121, results: 'All published', status: 'Closed', tone: 'neutral' },
  { year: '2022/2023', semester: 'Second Semester', students: 432, courses: 112, results: 'All published', status: 'Archived', tone: 'neutral' },
  { year: '2022/2023', semester: 'First Semester', students: 440, courses: 112, results: 'All published', status: 'Archived', tone: 'neutral' },
]

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-[13px] text-muted">{k}</dt>
      <dd className="text-lg font-semibold tabular">{v}</dd>
    </div>
  )
}

function Check({ label, sub, checked, onChange }: { label: string; sub: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]" />
      <span>
        <span className="block text-sm font-medium text-ink">{label}</span>
        <span className="block text-[13px] text-muted">{sub}</span>
      </span>
    </label>
  )
}
