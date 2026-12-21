import React, { useMemo } from 'react'
import { BookOpen, Building2, GraduationCap, Layers, Users } from 'lucide-react'
import { Badge, Button, PageHeader, Panel, TableWrap, Td, Th } from '../shared/ui'
import { useStore } from '../shared/store'
import { COURSE_CATEGORIES } from '../shared/demoData'

export function Departments() {
  const { state, go } = useStore()

  const stats = useMemo(() => {
    return state.departments.map((d) => {
      const students = state.students.filter((s) => s.dept === d.code)
      const courses = state.courses.filter((c) => c.dept === d.code)
      const approved = courses.filter((c) => state.workflow[c.code]?.approved)
      return { dept: d, students: students.length, courses: courses.length, approved: approved.length }
    })
  }, [state])

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const c of state.courses) counts[c.category] = (counts[c.category] ?? 0) + 1
    return counts
  }, [state.courses])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Departments & Programmes"
        description="The HND programme is organised into departments, each offering levels 200–400 and its own course structure."
        actions={
          <Button icon={<GraduationCap className="h-4 w-4" />} onClick={() => go('courses')}>
            Browse courses
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {stats.map(({ dept, students, courses, approved }) => (
          <article key={dept.code} className="flex flex-col rounded-xl border border-line bg-surface shadow-[0_1px_2px_rgba(13,28,46,0.04)]">
            <div className="flex items-start gap-3 border-b border-line p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy font-display text-[15px] font-bold text-white">{dept.code}</span>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-lg font-semibold leading-6 text-ink">{dept.name}</h2>
                <p className="mt-0.5 text-[13px] text-muted">{dept.programme}</p>
              </div>
            </div>
            <div className="flex-1 space-y-3 p-5 text-[13px]">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-muted"><Users className="h-4 w-4" /> Students (demo)</span>
                <span className="tnum font-semibold text-ink">{students}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-muted"><BookOpen className="h-4 w-4" /> Courses in workspace</span>
                <span className="tnum font-semibold text-ink">{courses}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-muted"><Layers className="h-4 w-4" /> Levels offered</span>
                <span className="flex gap-1.5">
                  {dept.levels.map((l) => (
                    <Badge key={l} tone="neutral" dot={false} className="font-mono">{l}</Badge>
                  ))}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Approved courses</span>
                <Badge tone={approved > 0 ? 'success' : 'neutral'}>{approved} of {courses}</Badge>
              </div>
              <p className="border-t border-line pt-3 text-xs text-muted">
                Head of Department: <span className="font-medium text-ink-soft">{dept.head}</span>
              </p>
            </div>
            <div className="border-t border-line px-5 py-3">
              <Button size="sm" className="w-full" onClick={() => go('students')}>
                View students
              </Button>
            </div>
          </article>
        ))}
      </div>

      <Panel
        title="Course categories in the HND structure"
        description="Each course belongs to one category. The category is stored on the course and printed alongside results where required."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {COURSE_CATEGORIES.map((cat) => (
            <div key={cat} className="rounded-lg border border-line bg-sunken p-4">
              <div className="flex items-center justify-between">
                <p className="font-display text-[17px] font-semibold text-ink">{cat}</p>
                <span className="tnum rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-ink-soft ring-1 ring-line">{categoryCounts[cat] ?? 0} courses</span>
              </div>
              <p className="mt-1.5 text-[13px] leading-5 text-ink-soft">
                {cat === 'Fundamental'
                  ? 'Core scientific and engineering foundations shared across the department.'
                  : cat === 'Professional'
                    ? 'Department-specific technical courses that define the option.'
                    : 'General studies such as entrepreneurship, law and communication.'}
              </p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel padded={false} title="Departments at a glance">
        <TableWrap className="rounded-none border-0">
          <table className="w-full min-w-[760px] border-collapse">
            <thead>
              <tr>
                <Th>Code</Th>
                <Th>Department</Th>
                <Th>Head of Department</Th>
                <Th align="center">Levels</Th>
                <Th align="right">Students</Th>
                <Th align="right">Courses</Th>
                <Th>Programme</Th>
              </tr>
            </thead>
            <tbody>
              {state.departments.map((d) => (
                <tr key={d.code} className="hover:bg-sunken/60">
                  <Td><span className="font-mono text-[13px] font-semibold">{d.code}</span></Td>
                  <Td className="font-medium">{d.name}</Td>
                  <Td className="text-[13px] text-ink-soft">{d.head}</Td>
                  <Td align="center" className="font-mono text-[13px]">{d.levels.join(' · ')}</Td>
                  <Td align="right" className="tnum">{state.students.filter((s) => s.dept === d.code).length}</Td>
                  <Td align="right" className="tnum">{state.courses.filter((c) => c.dept === d.code).length}</Td>
                  <Td className="text-[13px] text-ink-soft">{d.programme}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      </Panel>

      <p className="flex items-center gap-2 text-xs text-muted">
        <Building2 className="h-3.5 w-3.5" /> Department codes follow the legacy workbooks: AMS, BOW, CSN, EPS, FSD, SWE and TEL.
      </p>
    </div>
  )
}
