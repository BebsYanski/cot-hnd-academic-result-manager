import React, { useMemo, useState } from 'react'
import { BookOpen, Plus, SearchX } from 'lucide-react'
import { Badge, Button, Dialog, EmptyState, PageHeader, Panel, SearchInput, SelectField, StatusBadge, TableWrap, Td, TextField, Th } from '../shared/ui'
import { courseViews } from '../shared/derive'
import { ROSTER } from '../shared/demoData'
import { useStore } from '../shared/store'
import type { Course, CourseCategory, CourseSemester, Level } from '../shared/types'

const CATEGORY_TONE: Record<CourseCategory, 'info' | 'neutral' | 'warning'> = {
  Professional: 'info',
  Fundamental: 'neutral',
  Transversal: 'warning',
}

export function Courses() {
  const { state, update, go, notify } = useStore()
  const [query, setQuery] = useState('')
  const [dept, setDept] = useState('all')
  const [level, setLevel] = useState('all')
  const [category, setCategory] = useState('all')
  const [addOpen, setAddOpen] = useState(false)

  const [form, setForm] = useState({
    code: '',
    title: '',
    credits: '3',
    category: 'Professional' as CourseCategory,
    dept: 'CSN',
    level: '300' as Level,
    semester: 'First' as CourseSemester,
    instructor: '',
  })
  const [error, setError] = useState('')

  const views = useMemo(() => courseViews(state), [state])
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return views.filter((v) => {
      const c = v.course
      if (dept !== 'all' && c.dept !== dept) return false
      if (level !== 'all' && c.level !== level) return false
      if (category !== 'all' && c.category !== category) return false
      if (!q) return true
      return c.code.toLowerCase().includes(q) || c.title.toLowerCase().includes(q) || c.instructor.toLowerCase().includes(q)
    })
  }, [views, query, dept, level, category])

  const openCourse = (code: string) => {
    const wf = state.workflow[code]
    if (wf?.submitted || wf?.approved) go('results', { courseCode: code })
    else go('mark-entry', { courseCode: code })
  }

  const openAdd = () => {
    setForm({ code: '', title: '', credits: '3', category: 'Professional', dept: 'CSN', level: '300', semester: 'First', instructor: '' })
    setError('')
    setAddOpen(true)
  }

  const addCourse = () => {
    const rawCode = form.code.trim().toUpperCase().replace(/\s+/g, ' ')
    const code = /^[A-Z]{2,4}\s?\d{3}$/.test(rawCode) ? rawCode.replace(/^([A-Z]+)\s?(\d{3})$/, '$1 $2') : ''
    const title = form.title.trim()
    const credits = Number(form.credits)
    if (!code) return setError('Course code must look like CSN 311 (2–4 letters followed by 3 digits).')
    if (state.courses.some((c) => c.code === code)) return setError(`${code} already exists in the course catalogue.`)
    if (!title) return setError('Course title is required.')
    if (!Number.isInteger(credits) || credits < 1 || credits > 10) return setError('Credits must be a whole number between 1 and 10.')
    if (!form.instructor.trim()) return setError('Instructor name is required.')

    const course: Course = {
      code,
      title,
      credits,
      category: form.category,
      dept: form.dept,
      level: form.level,
      semester: form.semester,
      instructor: form.instructor.trim(),
      caMax: 30,
      examMax: 70,
    }
    // A new course starts with the demo cohort enrolled and blank marks (never zero).
    const marksheet = ROSTER.slice(0, 24).map((r) => ({ sn: r.sn, studentNumber: r.studentNumber, name: r.name, ca: null, exam: null }))
    update(
      (prev) => ({
        ...prev,
        courses: [...prev.courses, course],
        marksheets: { ...prev.marksheets, [code]: marksheet },
      }),
      `created course ${code} ${title}`,
    )
    notify('success', 'Course added', `${code} ${title} was created with 24 demo students and blank marks.`)
    setAddOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Courses"
        description="The course catalogue for the HND programme. Each course has a credit value, category, owning department and a class marksheet."
        actions={
          <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={openAdd}>
            Add course
          </Button>
        }
      />

      <Panel padded={false}>
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-end">
          <div className="min-w-0 flex-1">
            <label htmlFor="course-search" className="mb-1.5 block text-[13px] font-medium text-ink-soft">Search courses</label>
            <SearchInput value={query} onChange={setQuery} placeholder="Search by course code, title or instructor…" />
          </div>
          <SelectField label="Department" value={dept} onChange={setDept} options={[{ value: 'all', label: 'All departments' }, ...state.departments.map((d) => ({ value: d.code, label: d.code }))]} className="lg:w-40" />
          <SelectField label="Level" value={level} onChange={setLevel} options={[{ value: 'all', label: 'All levels' }, { value: '200', label: '200' }, { value: '300', label: '300' }, { value: '400', label: '400' }]} className="lg:w-32" />
          <SelectField label="Category" value={category} onChange={setCategory} options={[{ value: 'all', label: 'All categories' }, { value: 'Fundamental', label: 'Fundamental' }, { value: 'Professional', label: 'Professional' }, { value: 'Transversal', label: 'Transversal' }]} className="lg:w-44" />
        </div>

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={<SearchX className="h-5 w-5" />} title="No courses match these filters">
              Adjust the search or filters, or add a new course to the catalogue.
            </EmptyState>
          </div>
        ) : (
          <TableWrap className="rounded-none border-0">
            <table className="w-full min-w-[1040px] border-collapse">
              <thead>
                <tr>
                  <Th>Code</Th>
                  <Th>Course title</Th>
                  <Th align="center">Credits</Th>
                  <Th>Category</Th>
                  <Th>Department</Th>
                  <Th align="center">Level</Th>
                  <Th>Instructor</Th>
                  <Th align="center">CA / Exam</Th>
                  <Th>Status</Th>
                  <Th align="right">Action</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(({ course, counts, status, locked }) => (
                  <tr key={course.code} className="hover:bg-sunken/60">
                    <Td><span className="font-mono text-[13px] font-semibold">{course.code}</span></Td>
                    <Td className="font-medium">{course.title}</Td>
                    <Td align="center" className="tnum">{course.credits}</Td>
                    <Td><Badge tone={CATEGORY_TONE[course.category]} dot={false}>{course.category}</Badge></Td>
                    <Td className="text-[13px]">{course.dept}</Td>
                    <Td align="center" className="font-mono text-[13px]">{course.level}</Td>
                    <Td className="text-[13px] text-ink-soft">{course.instructor}</Td>
                    <Td align="center" className="tnum text-[13px]">{course.caMax} / {course.examMax}</Td>
                    <Td><StatusBadge status={status} /></Td>
                    <Td align="right">
                      <Button size="sm" variant={status === 'Needs Attention' && !locked ? 'primary' : 'secondary'} onClick={() => openCourse(course.code)}>
                        {locked ? 'Review' : 'Open marksheet'}
                      </Button>
                      <span className="sr-only">{counts.registered} registered</span>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-muted">
          <span>Showing <strong className="text-ink-soft">{filtered.length}</strong> of <strong className="text-ink-soft">{views.length}</strong> courses. Status is calculated from entered marks and approvals.</span>
          <span className="flex items-center gap-1.5"><BookOpen className="h-3.5 w-3.5" /> CA max 30 · Exam max 70 · Total 100</span>
        </div>
      </Panel>

      <Dialog
        open={addOpen}
        title="Add a course"
        description="Create a new course in the demo catalogue."
        onClose={() => setAddOpen(false)}
        footer={
          <>
            <Button onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={addCourse}>Add course</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="Course code" value={form.code} onChange={(v) => setForm({ ...form, code: v })} placeholder="CSN 311" hint="Format: DEPT 3 digits, e.g. CSN 311." />
          <TextField label="Credits" type="number" value={form.credits} onChange={(v) => setForm({ ...form, credits: v })} hint="1–10 credit units." />
          <TextField label="Course title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} placeholder="e.g. Mobile Application Development" className="sm:col-span-2" />
          <SelectField label="Category" value={form.category} onChange={(v) => setForm({ ...form, category: v as CourseCategory })} options={['Fundamental', 'Professional', 'Transversal']} />
          <SelectField label="Department" value={form.dept} onChange={(v) => setForm({ ...form, dept: v })} options={state.departments.map((d) => ({ value: d.code, label: `${d.code} — ${d.shortName}` }))} />
          <SelectField label="Level" value={form.level} onChange={(v) => setForm({ ...form, level: v as Level })} options={['200', '300', '400']} />
          <SelectField label="Semester" value={form.semester} onChange={(v) => setForm({ ...form, semester: v as CourseSemester })} options={['First', 'Second']} />
          <TextField label="Instructor" value={form.instructor} onChange={(v) => setForm({ ...form, instructor: v })} placeholder="e.g. Dr. A. Nfor" className="sm:col-span-2" />
        </div>
        <p className="mt-3 text-xs leading-5 text-muted">
          The course starts with the first 24 students of the demo cohort enrolled and blank marks. Blank marks stay “missing” until entered.
        </p>
        {error && <p className="mt-3 text-sm font-medium text-danger" role="alert">{error}</p>}
      </Dialog>
    </div>
  )
}
