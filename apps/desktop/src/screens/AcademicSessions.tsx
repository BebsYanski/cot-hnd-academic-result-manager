import React, { useState } from 'react'
import { Archive, CalendarRange, CheckCircle2, Clock, Plus } from 'lucide-react'
import { Badge, Button, Dialog, Hint, PageHeader, Panel, SelectField, TableWrap, Td, TextField, Th, type Tone } from '../shared/ui'
import { useStore } from '../shared/store'
import type { SemesterName, SessionInfo } from '../shared/types'

function statusTone(status: SessionInfo['status']): Tone {
  if (status === 'Active') return 'success'
  if (status === 'Planning') return 'info'
  return 'neutral'
}

export function AcademicSessions() {
  const { state, update, notify } = useStore()
  const [newOpen, setNewOpen] = useState(false)
  const [year, setYear] = useState('2026/2027')
  const [semester, setSemester] = useState<SemesterName>('First Semester')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [pendingSet, setPendingSet] = useState<SessionInfo | null>(null)

  const active = state.activeSession

  const createSession = () => {
    const cleanYear = year.trim()
    if (!/^\d{4}\/\d{4}$/.test(cleanYear)) {
      setError('Enter the academic year as YYYY/YYYY, for example 2026/2027.')
      return
    }
    const start = Number(cleanYear.slice(0, 4))
    if (Number(cleanYear.slice(5)) !== start + 1) {
      setError('The second year must follow the first, for example 2026/2027.')
      return
    }
    if (state.sessions.some((s) => s.year === cleanYear && s.semester === semester)) {
      setError(`${cleanYear} ${semester} already exists.`)
      return
    }
    update(
      (prev) => ({
        ...prev,
        sessions: [
          ...prev.sessions,
          { year: cleanYear, semester, status: 'Planning', students: 0, coursesOffered: 0, note: note.trim() || 'Planned session.' },
        ],
      }),
      `created academic session ${cleanYear} ${semester}`,
    )
    setNewOpen(false)
    setError('')
    setNote('')
    notify('success', 'Session created', `${cleanYear} · ${semester} was added as Planning.`)
  }

  const setActive = (target: SessionInfo) => {
    update((prev) => ({
      ...prev,
      activeSession: { year: target.year, semester: target.semester },
      sessions: prev.sessions.map((s) => {
        if (s.year === target.year && s.semester === target.semester) return { ...s, status: 'Active' as const }
        if (s.status === 'Active') {
          return { ...s, status: 'Archived' as const, students: prev.students.length, coursesOffered: prev.courses.length }
        }
        return s
      }),
    }), `switched active session to ${target.year} ${target.semester}`)
    setPendingSet(null)
    notify('success', 'Active session updated', `${target.semester} ${target.year} is now the working session.`)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academic Sessions"
        description="Each session is an academic year and semester. Marks and transcripts are always tied to the session they belong to."
        actions={
          <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setNewOpen(true)}>
            New session
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl bg-navy p-5 text-white lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/60">Current working session</p>
              <p className="mt-2 font-display text-[28px] font-semibold leading-9">{active.semester} · {active.year}</p>
              <p className="mt-1 text-sm text-white/70">
                New marks, imports and workflow actions apply to this session. Switching sessions does not delete anything.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success-dark">
              <span className="h-1.5 w-1.5 rounded-full bg-success" /> Active
            </span>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <dt className="text-xs text-white/55">Courses in workspace</dt>
              <dd className="tnum mt-1 font-display text-2xl font-semibold">{state.courses.length}</dd>
            </div>
            <div>
              <dt className="text-xs text-white/55">Students in register</dt>
              <dd className="tnum mt-1 font-display text-2xl font-semibold">{state.students.length}</dd>
            </div>
            <div>
              <dt className="text-xs text-white/55">Published courses</dt>
              <dd className="tnum mt-1 font-display text-2xl font-semibold">{Object.values(state.workflow).filter((w) => w.published).length}</dd>
            </div>
            <div>
              <dt className="text-xs text-white/55">Institution</dt>
              <dd className="mt-1 text-sm font-medium leading-5">UB College of Technology</dd>
            </div>
          </dl>
        </div>

        <Panel title="How sessions work">
          <ul className="space-y-3 text-[13px] leading-5 text-ink-soft">
            <li className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> Only one session is active at a time; it is shown in the top bar.</li>
            <li className="flex gap-2.5"><Archive className="mt-0.5 h-4 w-4 shrink-0 text-muted" /> Archived sessions are read-only history and never feed current reports.</li>
            <li className="flex gap-2.5"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> Planning sessions can be prepared before marks entry starts.</li>
          </ul>
        </Panel>
      </div>

      <Panel padded={false} title="All sessions" description={`${state.sessions.length} sessions recorded · demo history from the College of Technology archive`}>
        <TableWrap className="rounded-none border-0">
          <table className="w-full min-w-[860px] border-collapse">
            <thead>
              <tr>
                <Th>Academic year</Th>
                <Th>Semester</Th>
                <Th>Status</Th>
                <Th align="right">Students</Th>
                <Th align="right">Courses offered</Th>
                <Th>Notes</Th>
                <Th align="right">Action</Th>
              </tr>
            </thead>
            <tbody>
              {state.sessions.map((s) => {
                const isCurrent = s.year === active.year && s.semester === active.semester
                return (
                  <tr key={`${s.year}-${s.semester}`} className={isCurrent ? 'bg-primary-soft/25' : 'hover:bg-sunken/60'}>
                    <Td>
                      <span className="font-mono text-[13px] font-semibold">{s.year}</span>
                    </Td>
                    <Td>{s.semester}</Td>
                    <Td>
                      <Badge tone={statusTone(s.status)}>{s.status}</Badge>
                    </Td>
                    <Td align="right" className="tnum">{(isCurrent ? state.students.length : s.students).toLocaleString('en-GB')}</Td>
                    <Td align="right" className="tnum">{isCurrent ? state.courses.length : s.coursesOffered}</Td>
                    <Td className="max-w-[260px] text-[13px] text-ink-soft">{s.note}</Td>
                    <Td align="right">
                      {isCurrent ? (
                        <span className="text-xs font-medium text-success-dark">Working session</span>
                      ) : s.status === 'Archived' ? (
                        <span className="inline-flex items-center gap-1 text-xs text-muted"><Archive className="h-3.5 w-3.5" /> Locked</span>
                      ) : (
                        <Button size="sm" onClick={() => setPendingSet(s)}>
                          Set as active
                        </Button>
                      )}
                    </Td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </TableWrap>
      </Panel>

      <Hint tone="info">
        <CalendarRange className="mr-1 inline h-3.5 w-3.5" /> Marking periods follow the HND calendar: First Semester and Second Semester. Legacy workbooks used labels such as “FIRST SEMESTER 2025/2026”, which map directly to these sessions.
      </Hint>

      <Dialog
        open={newOpen}
        title="Create academic session"
        description="Add a new year and semester to the workspace."
        onClose={() => setNewOpen(false)}
        footer={
          <>
            <Button onClick={() => setNewOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={createSession}>Create session</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="Academic year" value={year} onChange={setYear} placeholder="2026/2027" hint="Format: YYYY/YYYY" />
          <SelectField label="Semester" value={semester} onChange={(v) => setSemester(v as SemesterName)} options={['First Semester', 'Second Semester']} />
          <TextField label="Note (optional)" value={note} onChange={setNote} placeholder="e.g. Opens after First Semester publication" className="sm:col-span-2" />
        </div>
        {error && <p className="mt-3 text-sm font-medium text-danger" role="alert">{error}</p>}
      </Dialog>

      <Dialog
        open={pendingSet !== null}
        title="Switch the active session?"
        description={pendingSet ? `“${pendingSet.semester} ${pendingSet.year}” will become the working session.` : undefined}
        onClose={() => setPendingSet(null)}
        tone="warning"
        footer={
          <>
            <Button onClick={() => setPendingSet(null)}>Cancel</Button>
            <Button variant="primary" onClick={() => pendingSet && setActive(pendingSet)}>Switch session</Button>
          </>
        }
      >
        <p className="text-sm leading-6 text-ink-soft">
          The previously active session will be archived. No marks, approvals or transcripts are deleted. Archived sessions are kept as read-only history.
        </p>
      </Dialog>
    </div>
  )
}
