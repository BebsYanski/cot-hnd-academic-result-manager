import React, { useEffect, useState } from 'react'
import {
  Building,
  Scale,
  Calculator,
  Hash,
  CalendarRange,
  Building2,
  Users,
  HardDrive,
  FileSpreadsheet,
  Send,
  CloudCheck,
  Loader2,
  RotateCcw,
  AlertTriangle,
  Lock,
  CheckCircle2,
  Plus,
} from 'lucide-react'
import { AppShell, type NavKey } from '../shared/arm/AppShell'
import { Button, Badge, Panel, Hint } from '../shared/arm/ui'
import { Dialog } from '../shared/arm/Dialog'
import { GRADE_SCALE } from '../shared/arm/grading'

type Props = Partial<typeof args> & { onNavigate?: (key: NavKey) => void }

export default function SettingsBackup(props: Props) {
  const { section: initialSection, backupState, restoreOpen, canEditGrading, onNavigate } = { ...args, ...props }
  const [section, setSection] = useState(initialSection)
  const [backing, setBacking] = useState(backupState)
  const [restore, setRestore] = useState<string | null>(restoreOpen ? BACKUPS[2].when : null)
  const [ack, setAck] = useState(false)
  useEffect(() => setSection(initialSection), [initialSection])
  useEffect(() => setBacking(backupState), [backupState])
  useEffect(() => setRestore(restoreOpen ? BACKUPS[2].when : null), [restoreOpen])

  function backupNow() {
    setBacking('running')
    setTimeout(() => setBacking('done'), 1400)
  }

  return (
    <AppShell active="settings" onNavigate={onNavigate}>
      <div className="mx-auto flex max-w-[1240px] flex-col gap-6 p-4 md:p-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
          <p className="mt-1 text-[15px] text-muted">Institution details, grading rules, users and data safety.</p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <nav aria-label="Settings" className="flex gap-1 overflow-x-auto lg:flex-col">
            {SECTIONS.map((s) => {
              const Icon = s.icon
              const on = section === s.k
              return (
                <button
                  key={s.k}
                  onClick={() => (s.go ? onNavigate?.(s.go) : setSection(s.k))}
                  className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm ${on ? 'bg-primary-soft font-medium text-primary' : 'text-ink-soft hover:bg-surface'}`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {s.l}
                </button>
              )
            })}
          </nav>

          <div className="min-w-0">
            {section === 'backup' && (
              <div className="flex flex-col gap-6">
                {/* Status hero */}
                <Panel className="overflow-hidden">
                  <div className={`flex flex-col gap-5 p-6 md:flex-row md:items-center ${backing === 'done' ? 'bg-success-soft' : ''}`}>
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-success-soft">
                      {backing === 'running' ? <Loader2 className="h-6 w-6 animate-spin text-primary" /> : <CloudCheck className="h-6 w-6 text-success" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-xl font-semibold">
                        {backing === 'running' ? 'Backing up your data…' : backing === 'done' ? 'Backup completed just now' : 'Your data is backed up'}
                      </h2>
                      <p className="mt-1 text-sm text-ink-soft">
                        {backing === 'running'
                          ? 'Copying 506 students, 126 courses and all marks. Keep the app open — this takes under a minute.'
                          : backing === 'done'
                            ? 'Saved to both locations below at 10:52. You can keep working.'
                            : 'Last successful backup: today at 10:39 (12 minutes ago). Backups run every hour while the app is open.'}
                      </p>
                    </div>
                    <Button variant="primary" icon={<HardDrive className="h-4 w-4" />} disabled={backing === 'running'} onClick={backupNow}>
                      Create Backup Now
                    </Button>
                  </div>
                  <dl className="grid grid-cols-1 divide-y divide-line border-t border-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                    <div className="flex items-center gap-3 px-6 py-4">
                      <HardDrive className="h-5 w-5 shrink-0 text-muted" />
                      <div className="min-w-0 flex-1">
                        <dt className="text-[13px] text-muted">On this computer</dt>
                        <dd className="truncate text-sm font-medium">External drive (E:) › ARM Backups</dd>
                      </div>
                      <Badge tone="success">Working</Badge>
                    </div>
                    <div className="flex items-center gap-3 px-6 py-4">
                      <CloudCheck className="h-5 w-5 shrink-0 text-muted" />
                      <div className="min-w-0 flex-1">
                        <dt className="text-[13px] text-muted">Online copy</dt>
                        <dd className="truncate text-sm font-medium">Google Drive › COT Results</dd>
                      </div>
                      <Badge tone="success">Working</Badge>
                    </div>
                  </dl>
                </Panel>

                <Panel className="overflow-hidden">
                  <div className="border-b border-line px-5 py-4">
                    <h2 className="font-semibold">Backup history</h2>
                    <p className="text-[13px] text-muted">Kept for 90 days. Restoring replaces your current data, so we'll save a copy of it first.</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-sm">
                      <thead className="bg-sunken text-left text-[13px] text-ink-soft">
                        <tr className="border-b border-line">
                          <th className="px-5 py-3 font-medium">Date</th>
                          <th className="px-3 py-3 font-medium">Type</th>
                          <th className="px-3 py-3 font-medium">Contents</th>
                          <th className="px-3 py-3 font-medium">Result</th>
                          <th className="px-5 py-3 text-right font-medium"><span className="sr-only">Actions</span></th>
                        </tr>
                      </thead>
                      <tbody>
                        {BACKUPS.map((b) => (
                          <tr key={b.when} className="border-b border-line last:border-0">
                            <td className="px-5 py-3 font-medium">{b.when}</td>
                            <td className="px-3 py-3 text-ink-soft">{b.type}</td>
                            <td className="px-3 py-3 text-ink-soft">{b.contents}</td>
                            <td className="px-3 py-3">{b.ok ? <Badge tone="success">Successful</Badge> : <Badge tone="danger">Failed — drive not connected</Badge>}</td>
                            <td className="px-5 py-3 text-right">
                              {b.ok && <Button size="sm" variant="ghost" icon={<RotateCcw className="h-3.5 w-3.5" />} onClick={() => { setAck(false); setRestore(b.when) }}>Restore</Button>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Panel>
              </div>
            )}

            {section === 'grading' && (
              <div className="flex flex-col gap-6">
                <Panel className="overflow-hidden">
                  <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
                    <div className="min-w-0 flex-1">
                      <h2 className="font-semibold">Grading scale</h2>
                      <p className="text-[13px] text-muted">How a total mark out of 100 becomes a grade and grade points.</p>
                    </div>
                    {canEditGrading ? <Button size="sm" icon={<Plus className="h-4 w-4" />}>Add Grade</Button> : <Badge><Lock className="h-3 w-3" /> View only</Badge>}
                  </div>
                  <table className="w-full text-sm">
                    <thead className="bg-sunken text-left text-[13px] text-ink-soft">
                      <tr className="border-b border-line">
                        <th className="px-5 py-3 font-medium">Grade</th>
                        <th className="px-3 py-3 font-medium">Total mark from</th>
                        <th className="px-3 py-3 font-medium">to</th>
                        <th className="px-3 py-3 font-medium">Grade points</th>
                        <th className="px-5 py-3 font-medium">Meaning</th>
                      </tr>
                    </thead>
                    <tbody>
                      {GRADE_SCALE.map((g) => (
                        <tr key={g.grade} className="border-b border-line last:border-0">
                          <td className={`px-5 py-2.5 text-base font-semibold ${g.grade === 'F' ? 'text-danger' : ''}`}>{g.grade}</td>
                          {[g.min, g.max, g.points.toFixed(1)].map((v, i) => (
                            <td key={i} className="px-3 py-2.5">
                              <input defaultValue={v} disabled={!canEditGrading} className="h-9 w-20 rounded-md border border-line-strong bg-surface px-2.5 text-right tabular disabled:border-transparent disabled:bg-transparent" />
                            </td>
                          ))}
                          <td className="px-5 py-2.5 text-ink-soft">{g.remark}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="border-t border-line p-4">
                    {canEditGrading ? (
                      <Hint tone="warning">Changes apply to results that are not yet approved. Approved and published results keep the scale they were approved with.</Hint>
                    ) : (
                      <Hint>Only an administrator can change the grading scale. Ask Dr. M. Tabe if something needs updating.</Hint>
                    )}
                  </div>
                </Panel>
                <Panel className="p-6">
                  <h2 className="font-semibold">How GPA is calculated</h2>
                  <p className="mt-2 text-sm text-ink-soft">For each course, multiply its grade points by its credits. Add these together, then divide by the total credits.</p>
                  <div className="mt-4 rounded-lg bg-sunken p-4 text-sm tabular">
                    <p className="text-muted">Example</p>
                    <p className="mt-1">CSN 301 · B (3.0) × 4 credits = 12.0</p>
                    <p>CSN 305 · A (4.0) × 3 credits = 12.0</p>
                    <p>GEN 301 · C (2.0) × 2 credits = 4.0</p>
                    <p className="mt-2 font-semibold">GPA = 28.0 ÷ 9 credits = 3.11</p>
                  </div>
                </Panel>
              </div>
            )}

            {section === 'institution' && (
              <Panel className="flex flex-col gap-4 p-6">
                <h2 className="font-semibold">Institution information</h2>
                <p className="-mt-2 text-sm text-muted">Printed on every transcript and report.</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Institution" value="University of Buea" />
                  <Field label="College / faculty" value="College of Technology" />
                  <Field label="Postal address" value="P.O. Box 63, Buea" />
                  <Field label="Results office email" value="results.cot@ubuea.cm" />
                </div>
                <div className="flex justify-end"><Button variant="primary">Save Changes</Button></div>
              </Panel>
            )}

            {section === 'users' && (
              <Panel className="overflow-hidden">
                <div className="flex items-center justify-between border-b border-line px-5 py-4">
                  <h2 className="font-semibold">User accounts</h2>
                  <Button size="sm" variant="primary" icon={<Plus className="h-4 w-4" />}>Invite User</Button>
                </div>
                <ul className="divide-y divide-line text-sm">
                  {[
                    ['J. Megoze', 'Results Administrator', 'Enter marks, manage records, generate transcripts'],
                    ['Dr. M. Tabe', 'Head of Department · Approver', 'Approve results, change grading scale'],
                    ['Mrs. B. Fon', 'Lecturer', 'Enter marks for her own courses only'],
                  ].map(([n, r, p]) => (
                    <li key={n} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{n}</p>
                        <p className="text-[13px] text-muted">{p}</p>
                      </div>
                      <Badge tone="info">{r}</Badge>
                    </li>
                  ))}
                </ul>
              </Panel>
            )}

            {!['backup', 'grading', 'institution', 'users'].includes(section) && (
              <Panel className="p-10 text-center">
                <p className="font-medium">{SECTIONS.find((s) => s.k === section)?.l}</p>
                <p className="mt-1 text-sm text-muted">These preferences use sensible defaults. Change them only if your office works differently.</p>
              </Panel>
            )}
          </div>
        </div>
      </div>

      <Dialog
        open={!!restore}
        onClose={() => setRestore(null)}
        title={`Restore the backup from ${restore}?`}
        description="All students, courses and marks will go back to how they were at that time."
        footer={
          <>
            <Button onClick={() => setRestore(null)}>Cancel</Button>
            <Button variant="danger" disabled={!ack} icon={<RotateCcw className="h-4 w-4" />} onClick={() => setRestore(null)}>Restore This Backup</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex gap-3 rounded-lg border border-danger-line bg-danger-soft p-4 text-sm">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
            <div className="text-ink-soft">
              <p className="font-medium text-ink">Work done since then will be replaced:</p>
              <ul className="mt-1.5 list-disc pl-5">
                <li>Marks entered for CSN 301 and CSN 307 today</li>
                <li>44 students imported into CSN Level 300</li>
              </ul>
            </div>
          </div>
          <p className="flex items-start gap-2 text-sm text-ink-soft">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> Before restoring, we'll save a backup of your current data, so you can undo this.
          </p>
          <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-soft">
            <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--color-danger)]" />
            I understand that current data will be replaced by this backup.
          </label>
        </div>
      </Dialog>
    </AppShell>
  )
}

export const args = {
  section: 'backup',
  backupState: 'idle',
  restoreOpen: false,
  canEditGrading: true,
}

export const argTypes = {
  section: { control: 'select', options: ['backup', 'grading', 'institution', 'users'] },
  backupState: { control: 'radio', options: ['idle', 'running', 'done'] },
  restoreOpen: { control: 'boolean' },
  canEditGrading: { control: 'boolean' },
}

const SECTIONS: { k: string; l: string; icon: React.ElementType; go?: NavKey }[] = [
  { k: 'backup', l: 'Data backup', icon: HardDrive },
  { k: 'institution', l: 'Institution information', icon: Building },
  { k: 'grading', l: 'Grading scale & GPA', icon: Scale },
  { k: 'credits', l: 'Course credits', icon: Hash },
  { k: 'gpa', l: 'GPA rounding', icon: Calculator },
  { k: 'sessions', l: 'Academic sessions', icon: CalendarRange, go: 'sessions' },
  { k: 'departments', l: 'Departments', icon: Building2, go: 'departments' },
  { k: 'users', l: 'User accounts', icon: Users },
  { k: 'importexport', l: 'Import & export', icon: FileSpreadsheet },
  { k: 'communication', l: 'Communication', icon: Send },
]

const BACKUPS = [
  { when: 'Today, 10:39', type: 'Automatic', contents: '506 students · 126 courses · 4,812 marks', ok: true },
  { when: 'Today, 09:39', type: 'Automatic', contents: '462 students · 126 courses · 4,640 marks', ok: true },
  { when: 'Yesterday, 17:05', type: 'Manual', contents: '462 students · 126 courses · 4,201 marks', ok: true },
  { when: 'Yesterday, 16:05', type: 'Automatic', contents: '—', ok: false },
  { when: 'Wed 12 Feb, 17:30', type: 'Manual', contents: '462 students · 126 courses · 3,976 marks', ok: true },
]

function Field({ label, value }: { label: string; value: string }) {
  const id = React.useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium text-ink-soft">{label}</label>
      <input id={id} defaultValue={value} className="h-10 rounded-lg border border-line-strong bg-surface px-3 text-sm" />
    </div>
  )
}
