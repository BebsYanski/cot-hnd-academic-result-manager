import React, { useEffect, useState } from 'react'
import { Search, UserPlus, FileSpreadsheet, Copy, X, Pencil, Mail, Phone, SearchX, AlertTriangle } from 'lucide-react'
import { AppShell, type NavKey } from '../shared/arm/AppShell'
import { Button, Badge, PageHeader, Panel, type Tone } from '../shared/arm/ui'
import { STUDENTS, DEPARTMENTS, type Student } from '../shared/arm/data'

type Props = Partial<typeof args> & { onNavigate?: (key: NavKey) => void }

export default function Students(props: Props) {
  const { search, profileOpen, onlyDuplicates, onNavigate } = { ...args, ...props }
  const [query, setQuery] = useState(search)
  const [dept, setDept] = useState('All')
  const [dupes, setDupes] = useState(onlyDuplicates)
  const [selected, setSelected] = useState<number | null>(profileOpen ? 0 : null)
  useEffect(() => setQuery(search), [search])
  useEffect(() => setSelected(profileOpen ? 0 : null), [profileOpen])
  useEffect(() => setDupes(onlyDuplicates), [onlyDuplicates])

  const flagged = STUDENTS.filter((s) => s.flag).length
  const list = STUDENTS.map((s, i) => ({ ...s, i })).filter((s) => {
    if (dupes && !s.flag) return false
    if (dept !== 'All' && s.dept !== dept) return false
    if (query && !`${s.id} ${s.name}`.toLowerCase().includes(query.toLowerCase())) return false
    return true
  })
  const sel = selected !== null ? STUDENTS[selected] : null

  return (
    <AppShell active="students" onNavigate={onNavigate}>
      <div className="flex min-h-full">
        <div className="mx-auto flex min-w-0 max-w-[1240px] flex-1 flex-col gap-5 p-4 md:p-8">
          <PageHeader
            title="Students"
            description="506 students registered in 2024/2025. Each student is identified by their student number, never by name."
            actions={
              <>
                <Button icon={<FileSpreadsheet className="h-4 w-4" />} onClick={() => onNavigate?.('import')}>Import from Excel</Button>
                <Button variant="primary" icon={<UserPlus className="h-4 w-4" />}>Add Student</Button>
              </>
            }
          />

          {flagged > 0 && !dupes && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-warning-line bg-warning-soft px-4 py-3 text-sm">
              <AlertTriangle className="h-4 w-4 shrink-0 text-warning" />
              <span className="min-w-0 flex-1 text-ink-soft">
                <span className="font-medium text-ink">{flagged} records may be duplicates.</span> One student number is used twice, and two students share the same name.
              </span>
              <button onClick={() => setDupes(true)} className="font-medium text-warning underline">Review them</button>
            </div>
          )}

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1 md:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or student number"
                className="h-10 w-full rounded-lg border border-line-strong bg-surface pl-9 pr-3 text-sm"
              />
            </div>
            <select value={dept} onChange={(e) => setDept(e.target.value)} className="h-10 rounded-lg border border-line-strong bg-surface px-3 text-sm" aria-label="Department">
              <option value="All">All departments</option>
              {DEPARTMENTS.map((d) => <option key={d.code} value={d.code}>{d.code}</option>)}
            </select>
            <select className="h-10 rounded-lg border border-line-strong bg-surface px-3 text-sm" aria-label="Level">
              <option>All levels</option><option>Level 200</option><option>Level 300</option><option>Level 400</option>
            </select>
            <label className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-line-strong bg-surface px-3 text-sm">
              <input type="checkbox" checked={dupes} onChange={(e) => setDupes(e.target.checked)} className="h-4 w-4 accent-[var(--color-primary)]" />
              Possible duplicates only
            </label>
          </div>

          <Panel className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead className="bg-sunken text-left text-[13px] text-ink-soft">
                  <tr className="border-b border-line">
                    <th className="px-5 py-3 font-medium">Student no.</th>
                    <th className="px-3 py-3 font-medium">Full name</th>
                    <th className="px-3 py-3 font-medium">Department</th>
                    <th className="px-3 py-3 font-medium">Level</th>
                    <th className="px-3 py-3 font-medium">Session</th>
                    <th className="px-3 py-3 font-medium">Contact</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((s) => (
                    <tr
                      key={s.i}
                      onClick={() => setSelected(s.i)}
                      className={`cursor-pointer border-b border-line last:border-0 ${selected === s.i ? 'bg-primary-soft' : 'hover:bg-sunken'}`}
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold tabular">{s.id}</span>
                          {s.flag === 'duplicate-number' && <span title="This student number is used twice"><Copy className="h-3.5 w-3.5 text-danger" /></span>}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className="text-ink">{s.name}</span>
                        {s.flag === 'possible-duplicate' && <span className="ml-2 text-[12px] text-warning">Same name as another student</span>}
                        {s.flag === 'duplicate-number' && <span className="ml-2 text-[12px] text-danger">Number used twice</span>}
                      </td>
                      <td className="px-3 py-3 text-ink-soft">{s.dept}</td>
                      <td className="px-3 py-3 text-ink-soft tabular">{s.level}</td>
                      <td className="px-3 py-3 text-ink-soft tabular">2024/2025</td>
                      <td className="px-3 py-3 text-[13px] text-muted">{s.email ?? s.phone ?? <span className="text-warning">No contact details</span>}</td>
                      <td className="px-5 py-3"><Badge tone={STATUS_TONE[s.status]}>{s.status}</Badge></td>
                    </tr>
                  ))}
                  {list.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-6 py-16 text-center">
                        <SearchX className="mx-auto h-9 w-9 text-muted" />
                        <p className="mt-3 font-medium text-ink">No students match "{query}"</p>
                        <p className="mt-1 text-sm text-muted">Check the spelling, try the student number, or clear the filters.</p>
                        <div className="mt-4 flex justify-center gap-2">
                          <Button size="sm" onClick={() => { setQuery(''); setDept('All'); setDupes(false) }}>Clear Search & Filters</Button>
                          <Button size="sm" variant="primary" icon={<UserPlus className="h-4 w-4" />}>Add a New Student</Button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="border-t border-line px-5 py-3 text-[13px] text-muted">Showing {list.length} of 506 students</div>
          </Panel>
        </div>

        {/* Profile panel */}
        {sel && (
          <aside className="fixed inset-y-0 right-0 z-30 flex w-full max-w-[420px] flex-col border-l border-line bg-surface shadow-xl xl:static xl:z-auto xl:shadow-none">
            <div className="flex items-start gap-3 border-b border-line px-5 py-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
                {sel.name.split(' ').slice(0, 2).map((n) => n[0]).join('')}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-lg font-semibold">{sel.name}</h2>
                <p className="text-sm text-muted tabular">{sel.id} · {sel.dept} · Level {sel.level}</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg p-1.5 text-muted hover:bg-sunken" aria-label="Close profile">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <div className="flex flex-col gap-2 border-b border-line px-5 py-4 text-sm">
                <p className="flex items-center gap-2 text-ink-soft"><Mail className="h-4 w-4 text-muted" /> {sel.email ?? <span className="text-warning">No email — needed to send results</span>}</p>
                <p className="flex items-center gap-2 text-ink-soft"><Phone className="h-4 w-4 text-muted" /> {sel.phone ?? <span className="text-muted">No phone number</span>}</p>
                <div className="mt-1"><Badge tone={STATUS_TONE[sel.status]}>{sel.status}</Badge></div>
              </div>
              <div className="px-5 py-4">
                <h3 className="text-sm font-semibold">Enrolment and results</h3>
                <ol className="mt-3 flex flex-col">
                  {HISTORY.map((h, i) => (
                    <li key={h.term} className="relative flex gap-3 pb-4 last:pb-0">
                      {i < HISTORY.length - 1 && <span className="absolute left-[5px] top-4 bottom-0 w-px bg-line" aria-hidden />}
                      <span className={`relative mt-1.5 h-[11px] w-[11px] shrink-0 rounded-full border-2 ${i === 0 ? 'border-primary bg-surface' : 'border-success bg-success'}`} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="text-sm font-medium text-ink">{h.term}</p>
                          <p className="text-sm font-semibold tabular">{h.gpa}</p>
                        </div>
                        <p className="text-[13px] text-muted">Level {h.level} · {h.credits} · {h.status}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            <div className="flex gap-2 border-t border-line p-4">
              <Button className="flex-1" icon={<Pencil className="h-4 w-4" />}>Edit Student</Button>
              <Button className="flex-1" variant="primary" onClick={() => onNavigate?.('results')}>View Results</Button>
            </div>
          </aside>
        )}
      </div>
    </AppShell>
  )
}

export const args = {
  search: '',
  profileOpen: true,
  onlyDuplicates: false,
}

export const argTypes = {
  search: { control: 'text' },
  profileOpen: { control: 'boolean' },
  onlyDuplicates: { control: 'boolean' },
}

const STATUS_TONE: Record<Student['status'], Tone> = {
  Enrolled: 'success',
  Suspended: 'warning',
  Graduated: 'info',
  Withdrawn: 'neutral',
}

const HISTORY = [
  { term: '2024/2025 · First', level: '300', credits: '16 credits', gpa: 'In progress', status: 'Results in draft' },
  { term: '2023/2024 · Second', level: '200', credits: '18 of 18 credits', gpa: '3.14', status: 'Published' },
  { term: '2023/2024 · First', level: '200', credits: '17 of 18 credits', gpa: '2.86', status: 'Published' },
  { term: '2022/2023 · Second', level: '200', credits: '18 of 18 credits', gpa: '3.02', status: 'Published' },
]
