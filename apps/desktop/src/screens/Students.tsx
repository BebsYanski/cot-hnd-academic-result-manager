import React, { useMemo, useState } from 'react'
import { AlertTriangle, FileText, SearchX, UserPlus } from 'lucide-react'
import { Badge, Button, Dialog, EmptyState, Hint, PageHeader, Panel, SearchInput, SelectField, TableWrap, Td, TextField, Th, type Tone } from '../shared/ui'
import { useStore } from '../shared/store'
import type { Level, Student, StudentStatus } from '../shared/types'

const STATUS_TONE: Record<StudentStatus, Tone> = {
  Enrolled: 'success',
  Suspended: 'warning',
  Graduated: 'info',
  Withdrawn: 'neutral',
}

export function Students() {
  const { state, update, go, notify } = useStore()
  const [query, setQuery] = useState('')
  const [dept, setDept] = useState('all')
  const [level, setLevel] = useState('all')
  const [status, setStatus] = useState('all')
  const [addOpen, setAddOpen] = useState(false)

  const [form, setForm] = useState({ id: '', name: '', dept: 'CSN', level: '300' as Level, email: '', phone: '' })
  const [formError, setFormError] = useState('')

  const flagged = useMemo(() => state.students.filter((s) => s.flag), [state.students])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.students.filter((s) => {
      if (dept !== 'all' && s.dept !== dept) return false
      if (level !== 'all' && s.level !== level) return false
      if (status !== 'all' && s.status !== status) return false
      if (!q) return true
      return s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || (s.email ?? '').toLowerCase().includes(q)
    })
  }, [state.students, query, dept, level, status])

  const resetForm = () => {
    setForm({ id: '', name: '', dept: 'CSN', level: '300', email: '', phone: '' })
    setFormError('')
  }

  const addStudent = () => {
    const id = form.id.trim().toUpperCase().replace(/\s+/g, '')
    const name = form.name.trim().replace(/\s+/g, ' ')
    if (!id) return setFormError('Student number is required.')
    if (!/^[A-Z0-9-]{4,20}$/.test(id)) return setFormError('Student number should be 4–20 letters or digits, e.g. CT25A0101.')
    if (!name) return setFormError('Full name is required.')
    if (state.students.some((s) => s.id.toUpperCase() === id)) {
      return setFormError(`${id} already exists in the register. Student numbers must be unique — duplicate rows are never merged automatically.`)
    }
    const student: Student = {
      id,
      name,
      dept: form.dept,
      level: form.level,
      status: 'Enrolled',
      ...(form.email.trim() ? { email: form.email.trim() } : {}),
      ...(form.phone.trim() ? { phone: form.phone.trim() } : {}),
    }
    update((prev) => ({ ...prev, students: [student, ...prev.students] }), `added student ${name} (${id})`)
    notify('success', 'Student added', `${name} was added to ${form.dept} Level ${form.level}. Add them to course marksheets when ready.`)
    setAddOpen(false)
    resetForm()
  }

  const deptOptions = [{ value: 'all', label: 'All departments' }, ...state.departments.map((d) => ({ value: d.code, label: `${d.code} — ${d.shortName}` }))]
  const statusOptions = ['all', 'Enrolled', 'Suspended', 'Graduated', 'Withdrawn'].map((s) => ({ value: s, label: s === 'all' ? 'All statuses' : s }))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Students"
        description="Search the student register, check data-quality flags and open a student's transcript."
        actions={
          <Button variant="primary" icon={<UserPlus className="h-4 w-4" />} onClick={() => { resetForm(); setAddOpen(true) }}>
            Add student
          </Button>
        }
      />

      {flagged.length > 0 && (
        <Hint tone="warning">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <span>
              <strong>{flagged.length} data-quality flags</strong> were carried over from the legacy import:{' '}
              {Array.from(new Set(flagged.map((s) => s.id))).join(', ')}. Duplicate or similar student numbers are shown for review and never merged automatically.
            </span>
            <button type="button" className="font-semibold underline" onClick={() => { setQuery(''); setDept('all'); setLevel('all'); setStatus('all') }}>
              Clear filters
            </button>
          </div>
        </Hint>
      )}

      <Panel padded={false}>
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-end">
          <div className="min-w-0 flex-1">
            <label htmlFor="student-search" className="mb-1.5 block text-[13px] font-medium text-ink-soft">Search students</label>
            <div className="relative">
              <SearchInput value={query} onChange={setQuery} placeholder="Search by name, student number or e-mail…" />
            </div>
          </div>
          <SelectField label="Department" value={dept} onChange={setDept} options={deptOptions} className="lg:w-52" />
          <SelectField label="Level" value={level} onChange={setLevel} options={[{ value: 'all', label: 'All levels' }, { value: '200', label: 'Level 200' }, { value: '300', label: 'Level 300' }, { value: '400', label: 'Level 400' }]} className="lg:w-36" />
          <SelectField label="Status" value={status} onChange={setStatus} options={statusOptions} className="lg:w-40" />
        </div>

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={<SearchX className="h-5 w-5" />} title="No students match these filters">
              Try a different name, student number, department or level.
            </EmptyState>
          </div>
        ) : (
          <TableWrap className="rounded-none border-0">
            <table className="w-full min-w-[900px] border-collapse">
              <thead>
                <tr>
                  <Th>Student number</Th>
                  <Th>Full name</Th>
                  <Th>Department</Th>
                  <Th align="center">Level</Th>
                  <Th>Contact</Th>
                  <Th>Status</Th>
                  <Th align="right">Transcript</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, idx) => (
                  <tr key={`${s.id}-${idx}`} className="hover:bg-sunken/60">
                    <Td>
                      <span className="font-mono text-[13px] font-semibold">{s.id}</span>
                      {s.flag && (
                        <span className="ml-2 inline-flex items-center gap-1 rounded-full border border-warning-line bg-warning-soft px-2 py-0.5 text-[11px] font-medium text-warning-dark" title="Data-quality flag from the legacy import">
                          <AlertTriangle className="h-3 w-3" /> {s.flag === 'duplicate-number' ? 'Duplicate number' : 'Possible duplicate'}
                        </span>
                      )}
                    </Td>
                    <Td className="font-medium">{s.name}</Td>
                    <Td>
                      <span className="text-[13px]">{s.dept}</span>
                    </Td>
                    <Td align="center" className="tnum">{s.level}</Td>
                    <Td className="text-[13px] text-ink-soft">
                      <span className="block">{s.email ?? '—'}</span>
                      {s.phone && <span className="block text-xs text-muted">{s.phone}</span>}
                    </Td>
                    <Td>
                      <Badge tone={STATUS_TONE[s.status]}>{s.status}</Badge>
                    </Td>
                    <Td align="right">
                      <Button size="sm" icon={<FileText className="h-3.5 w-3.5" />} onClick={() => go('results', { studentId: s.id })}>
                        View
                      </Button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-muted">
          <span>
            Showing <strong className="text-ink-soft">{filtered.length}</strong> of <strong className="text-ink-soft">{state.students.length}</strong> students in the demo register.
          </span>
          <span>Student numbers are stored once; names are never used as identifiers.</span>
        </div>
      </Panel>

      <Dialog
        open={addOpen}
        title="Add a student"
        description="Register a new student in the demo directory."
        onClose={() => setAddOpen(false)}
        footer={
          <>
            <Button onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={addStudent}>Add student</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="Student number" value={form.id} onChange={(v) => setForm({ ...form, id: v })} placeholder="CT25A0101" hint="Unique identifier used on marksheets." />
          <TextField label="Full name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="e.g. Ngu Jane Mbah" />
          <SelectField label="Department" value={form.dept} onChange={(v) => setForm({ ...form, dept: v })} options={state.departments.map((d) => ({ value: d.code, label: `${d.code} — ${d.shortName}` }))} />
          <SelectField label="Level" value={form.level} onChange={(v) => setForm({ ...form, level: v as Level })} options={['200', '300', '400']} />
          <TextField label="E-mail (optional)" value={form.email} onChange={(v) => setForm({ ...form, email: v })} placeholder="name@ubstudent.cm" />
          <TextField label="Phone (optional)" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} placeholder="+237 6 …" />
        </div>
        {formError && <p className="mt-3 text-sm font-medium text-danger" role="alert">{formError}</p>}
      </Dialog>
    </div>
  )
}
