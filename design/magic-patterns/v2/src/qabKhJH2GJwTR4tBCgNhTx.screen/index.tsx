import React, { useState } from 'react'
import { Plus, Pencil, Users, BookOpen, ChevronRight } from 'lucide-react'
import { AppShell, type NavKey } from '../shared/arm/AppShell'
import { Button, Badge, PageHeader, Panel, Hint } from '../shared/arm/ui'
import { DEPARTMENTS } from '../shared/arm/data'

type Props = Partial<typeof args> & { onNavigate?: (key: NavKey) => void }

export default function Departments(props: Props) {
  const { selectedCode, onNavigate } = { ...args, ...props }
  const [code, setCode] = useState(selectedCode)
  const d = DEPARTMENTS.find((x) => x.code === code) ?? DEPARTMENTS[0]

  return (
    <AppShell active="departments" onNavigate={onNavigate}>
      <div className="mx-auto flex max-w-[1240px] flex-col gap-6 p-4 md:p-8">
        <PageHeader
          title="Departments & Programmes"
          description="The departments and specialities in the College of Technology, and the levels each one teaches."
          actions={<Button variant="primary" icon={<Plus className="h-4 w-4" />}>Add Department</Button>}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
          <Panel className="overflow-hidden">
            <ul className="divide-y divide-line">
              {DEPARTMENTS.map((x) => {
                const on = x.code === d.code
                return (
                  <li key={x.code}>
                    <button
                      onClick={() => setCode(x.code)}
                      aria-current={on}
                      className={`flex w-full items-center gap-4 px-5 py-4 text-left ${on ? 'bg-primary-soft' : 'hover:bg-sunken'}`}
                    >
                      <span className={`flex h-11 w-14 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${on ? 'bg-primary text-white' : 'bg-sunken text-ink'}`}>
                        {x.code}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-ink">{x.name}</span>
                        <span className="block text-[13px] text-muted">Levels {x.levels.join(', ')}</span>
                      </span>
                      <span className="hidden w-24 text-right text-sm text-ink-soft tabular sm:block">{x.students} students</span>
                      <span className="hidden w-24 text-right text-sm text-ink-soft tabular md:block">{x.courses} courses</span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted" />
                    </button>
                  </li>
                )
              })}
            </ul>
          </Panel>

          <div className="flex flex-col gap-4">
            <Panel className="p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-primary">{d.code}</p>
                  <h2 className="text-xl font-semibold leading-snug">{d.name}</h2>
                  <p className="mt-1 text-sm text-muted">Head of department: {d.head}</p>
                </div>
                <Button size="sm" icon={<Pencil className="h-3.5 w-3.5" />}>Edit</Button>
              </div>

              <h3 className="mt-6 text-sm font-semibold">Levels</h3>
              <table className="mt-2 w-full text-sm">
                <thead className="text-left text-[13px] text-muted">
                  <tr className="border-b border-line">
                    <th className="py-2 font-medium">Level</th>
                    <th className="py-2 text-right font-medium">Students</th>
                    <th className="py-2 text-right font-medium">Courses</th>
                    <th className="py-2 text-right font-medium">Results</th>
                  </tr>
                </thead>
                <tbody>
                  {d.levels.map((l, i) => (
                    <tr key={l} className="border-b border-line last:border-0">
                      <td className="py-2.5 font-medium">Level {l}</td>
                      <td className="py-2.5 text-right tabular">{Math.round(d.students / d.levels.length) + (i === 0 ? d.students % d.levels.length : 0)}</td>
                      <td className="py-2.5 text-right tabular">{Math.round(d.courses / d.levels.length)}</td>
                      <td className="py-2.5 text-right">
                        {i === 1 ? <Badge tone="warning">Draft</Badge> : <Badge tone="success">Approved</Badge>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button className="mt-3 flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                <Plus className="h-4 w-4" /> Add a level
              </button>

              <div className="mt-6 grid grid-cols-2 gap-2">
                <Button icon={<Users className="h-4 w-4" />} onClick={() => onNavigate?.('students')}>View Students</Button>
                <Button icon={<BookOpen className="h-4 w-4" />} onClick={() => onNavigate?.('courses')}>View Courses</Button>
              </div>
            </Panel>
            <Hint>These departments came from your Excel workbooks. Add, rename or close a department at any time — past results keep the name they had.</Hint>
          </div>
        </div>
      </div>
    </AppShell>
  )
}

export const args = {
  selectedCode: 'CSN',
}

export const argTypes = {
  selectedCode: { control: 'select', options: ['AMS', 'BOW', 'CSN', 'EPS', 'FSD', 'SWE', 'TEL'] },
}
