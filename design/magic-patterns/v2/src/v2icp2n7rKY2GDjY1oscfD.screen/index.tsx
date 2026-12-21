import React, { useEffect, useState } from 'react'
import { Plus, Copy, X, History, Search, PenLine } from 'lucide-react'
import { AppShell, type NavKey } from '../shared/arm/AppShell'
import { Button, Badge, PageHeader, Panel, SelectField, StatusBadge, Hint } from '../shared/arm/ui'
import { COURSES } from '../shared/arm/data'

type Props = Partial<typeof args> & { onNavigate?: (key: NavKey) => void }

export default function Courses(props: Props) {
  const { editing, onNavigate } = { ...args, ...props }
  const [open, setOpen] = useState<number | null>(editing ? 0 : null)
  const [query, setQuery] = useState('')
  useEffect(() => setOpen(editing ? 0 : null), [editing])

  const list = COURSES.map((c, i) => ({ ...c, i })).filter((c) => !query || `${c.code} ${c.title}`.toLowerCase().includes(query.toLowerCase()))
  const c = open !== null ? COURSES[open] : null

  return (
    <AppShell active="courses" onNavigate={onNavigate}>
      <div className="flex min-h-full">
        <div className="mx-auto flex min-w-0 max-w-[1240px] flex-1 flex-col gap-5 p-4 md:p-8">
          <PageHeader
            title="Courses"
            description="Course codes, credits and mark limits for 2024/2025. Changes here never alter results from earlier sessions."
            actions={
              <>
                <Button icon={<Copy className="h-4 w-4" />}>Reuse from Earlier Session</Button>
                <Button variant="primary" icon={<Plus className="h-4 w-4" />}>Add Course</Button>
              </>
            }
          />

          <div className="flex flex-wrap items-end gap-3">
            <div className="relative min-w-[220px] flex-1 md:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search course code or title" className="h-10 w-full rounded-lg border border-line-strong bg-surface pl-9 pr-3 text-sm" />
            </div>
            <SelectField label="Department" value="All departments" options={['All departments', 'CSN', 'EPS', 'SWE']} className="w-44" />
            <SelectField label="Level" value="Level 300" options={['All levels', 'Level 200', 'Level 300', 'Level 400']} className="w-36" />
            <SelectField label="Semester" value="First" options={['First', 'Second']} className="w-32" />
          </div>

          <Panel className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-sm">
                <thead className="bg-sunken text-left text-[13px] text-ink-soft">
                  <tr className="border-b border-line">
                    <th className="px-5 py-3 font-medium">Code</th>
                    <th className="px-3 py-3 font-medium">Title</th>
                    <th className="px-3 py-3 text-right font-medium">Credits</th>
                    <th className="px-3 py-3 font-medium">Type</th>
                    <th className="px-3 py-3 font-medium">Dept · Level</th>
                    <th className="px-3 py-3 font-medium">Instructor</th>
                    <th className="px-3 py-3 text-right font-medium">CA / Exam</th>
                    <th className="px-5 py-3 font-medium">Marks</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((x) => (
                    <tr key={x.code} onClick={() => setOpen(x.i)} className={`cursor-pointer border-b border-line last:border-0 ${open === x.i ? 'bg-primary-soft' : 'hover:bg-sunken'}`}>
                      <td className="px-5 py-3 font-semibold tabular whitespace-nowrap">{x.code}</td>
                      <td className="px-3 py-3 text-ink">{x.title}</td>
                      <td className="px-3 py-3 text-right tabular">{x.credits}</td>
                      <td className="px-3 py-3 text-ink-soft">{x.type}</td>
                      <td className="px-3 py-3 text-ink-soft tabular">{x.dept} · {x.level}</td>
                      <td className="px-3 py-3 text-ink-soft">{x.instructor}</td>
                      <td className="px-3 py-3 text-right text-ink-soft tabular">{x.caMax} / {x.examMax}</td>
                      <td className="px-5 py-3"><StatusBadge status={x.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>

        {c && (
          <aside className="fixed inset-y-0 right-0 z-30 flex w-full max-w-[420px] flex-col border-l border-line bg-surface shadow-xl xl:static xl:z-auto xl:shadow-none">
            <div className="flex items-start gap-3 border-b border-line px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-primary tabular">{c.code}</p>
                <h2 className="text-lg font-semibold">Edit course</h2>
              </div>
              <button onClick={() => setOpen(null)} className="rounded-lg p-1.5 text-muted hover:bg-sunken" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-5">
              <Field label="Course code" value={c.code} />
              <Field label="Course title" value={c.title} />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Credit value" value={String(c.credits)} />
                <SelectField label="Type" value={c.type} options={['Core', 'Elective', 'General']} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <SelectField label="Department" value={c.dept} options={['AMS', 'BOW', 'CSN', 'EPS', 'FSD', 'SWE', 'TEL']} />
                <SelectField label="Level" value={c.level} options={['200', '300', '400']} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <SelectField label="Semester" value={c.semester} options={['First', 'Second']} />
                <Field label="Instructor" value={c.instructor} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Maximum CA mark" value={String(c.caMax)} />
                <Field label="Maximum exam mark" value={String(c.examMax)} />
              </div>
              <Hint>CA and exam maximums must add up to 100. Changing them after marks are entered will ask you to confirm first.</Hint>

              <div className="rounded-lg border border-line">
                <p className="flex items-center gap-2 border-b border-line px-4 py-2.5 text-sm font-semibold"><History className="h-4 w-4 text-muted" /> Versions</p>
                <ul className="divide-y divide-line text-sm">
                  <li className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <span><span className="font-medium">2024/2025</span> <span className="text-muted">· 4 credits</span></span>
                    <Badge tone="info">This session</Badge>
                  </li>
                  <li className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <span><span className="font-medium">2023/2024</span> <span className="text-muted">· 3 credits</span></span>
                    <span className="text-[13px] text-muted">Kept for past results</span>
                  </li>
                </ul>
              </div>
            </div>
            <div className="flex gap-2 border-t border-line p-4">
              <Button className="flex-1" icon={<PenLine className="h-4 w-4" />} onClick={() => onNavigate?.('marks')}>Enter Marks</Button>
              <Button className="flex-1" variant="primary" onClick={() => setOpen(null)}>Save Changes</Button>
            </div>
          </aside>
        )}
      </div>
    </AppShell>
  )
}

export const args = {
  editing: true,
}

export const argTypes = {
  editing: { control: 'boolean' },
}

function Field({ label, value }: { label: string; value: string }) {
  const id = React.useId()
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium text-ink-soft">{label}</label>
      <input id={id} defaultValue={value} className="h-10 rounded-lg border border-line-strong bg-surface px-3 text-sm" />
    </div>
  )
}
