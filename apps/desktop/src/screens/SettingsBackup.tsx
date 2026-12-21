import React, { useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FolderOpen,
  HardDrive,
  Lock,
  RotateCcw,
  Save,
  ShieldCheck,
  Upload,
} from 'lucide-react'
import { GRADE_SCALE } from '@srm/core'
import { Badge, Button, Dialog, Hint, PageHeader, Panel, TextField } from '../shared/ui'
import { isAppState } from '../shared/demoData'
import { downloadText, timestampForFile } from '../shared/files'
import { formatDateTime, useStore } from '../shared/store'
import type { AppState } from '../shared/types'

export function SettingsBackup() {
  const { state, update, replaceState, resetDemo, notify, savedAt } = useStore()

  const [draft, setDraft] = useState({
    institution: state.settings.institution,
    currentUser: state.settings.currentUser,
    backupFolder: state.settings.backupFolder,
  })
  const [detailsSaved, setDetailsSaved] = useState(false)
  const [lastBackup, setLastBackup] = useState<{ name: string; at: Date } | null>(null)
  const [pendingRestore, setPendingRestore] = useState<{ state: AppState; fileName: string } | null>(null)
  const [restoreError, setRestoreError] = useState('')
  const [resetOpen, setResetOpen] = useState(false)
  const restoreInputRef = useRef<HTMLInputElement>(null)

  const storageKb = useMemo(() => (JSON.stringify(state).length / 1024).toFixed(1), [state])

  const saveDetails = () => {
    if (!draft.institution.trim() || !draft.currentUser.trim()) {
      notify('danger', 'Missing details', 'Institution and administrator name cannot be empty.')
      return
    }
    update((prev) => ({ ...prev, settings: { ...prev.settings, institution: draft.institution.trim(), currentUser: draft.currentUser.trim(), backupFolder: draft.backupFolder.trim() } }), 'updated workspace settings')
    setDetailsSaved(true)
    window.setTimeout(() => setDetailsSaved(false), 2500)
    notify('success', 'Settings saved', 'Institution and administrator details were updated.')
  }

  const toggleAutosave = () => {
    const next = !state.settings.autosave
    update((prev) => ({ ...prev, settings: { ...prev.settings, autosave: next } }))
    notify(next ? 'success' : 'warning', next ? 'Autosave turned on' : 'Autosave turned off', next ? 'Changes are saved automatically on this computer.' : 'Remember to create a backup before closing the app — unsaved changes will be lost.')
  }

  const createBackup = () => {
    const now = new Date()
    const name = `ub-cot-backup-${timestampForFile(now)}.json`
    downloadText(name, JSON.stringify(state, null, 2), 'application/json')
    setLastBackup({ name, at: now })
    notify('success', 'Backup created', `${name} was downloaded (${storageKb} KB). Keep it on a safe drive.`)
  }

  const onRestoreFile = async (file: File) => {
    setRestoreError('')
    if (!/\.json$/i.test(file.name)) {
      setRestoreError(`“${file.name}” is not a backup file. Choose a .json file created with “Create backup”.`)
      return
    }
    try {
      const text = await file.text()
      const parsed: unknown = JSON.parse(text)
      if (!isAppState(parsed)) {
        setRestoreError(`“${file.name}” is not a valid Academic Results Manager backup. No data was changed.`)
        return
      }
      setPendingRestore({ state: parsed, fileName: file.name })
    } catch {
      setRestoreError(`Could not read “${file.name}”. The file may be damaged. No data was changed.`)
    } finally {
      if (restoreInputRef.current) restoreInputRef.current.value = ''
    }
  }

  const confirmRestore = () => {
    if (!pendingRestore) return
    replaceState(pendingRestore.state, 'Backup restored')
    notify('success', 'Backup restored', `${pendingRestore.fileName} replaced the current workspace data.`)
    setPendingRestore(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Backup"
        description="Institution details, autosave, the locked grading scale, backups and restore."
        actions={
          <Badge tone={state.settings.autosave ? 'success' : 'warning'}>
            {state.settings.autosave ? 'Autosave on' : 'Autosave off'}
          </Badge>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Institution & admin */}
        <Panel title="Institution & administrator" description="Shown in the top bar, on transcripts and in the approval ledger.">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField label="Institution" value={draft.institution} onChange={(v) => setDraft({ ...draft, institution: v })} className="sm:col-span-2" />
            <TextField label="Administrator name & role" value={draft.currentUser} onChange={(v) => setDraft({ ...draft, currentUser: v })} hint="Used to stamp submissions, approvals and publications." />
            <TextField label="Backup folder (planned)" value={draft.backupFolder} onChange={(v) => setDraft({ ...draft, backupFolder: v })} hint="Where the desktop app will keep automatic backups." />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button variant="primary" icon={<Save className="h-4 w-4" />} onClick={saveDetails}>
              Save details
            </Button>
            {detailsSaved && (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success-dark">
                <CheckCircle2 className="h-4 w-4" /> Saved
              </span>
            )}
          </div>
        </Panel>

        {/* Autosave & storage */}
        <Panel title="Autosave & local storage">
          <div className="flex items-start justify-between gap-4 rounded-xl border border-line bg-sunken p-4">
            <div>
              <p className="text-sm font-semibold text-ink">Autosave changes</p>
              <p className="mt-1 text-[13px] leading-5 text-ink-soft">
                Every edit is written to this browser’s local storage within half a second. The top bar always shows whether changes are saving or saved.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={state.settings.autosave}
              aria-label="Autosave changes"
              onClick={toggleAutosave}
              className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${state.settings.autosave ? 'bg-success' : 'bg-line-strong'}`}
            >
              <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${state.settings.autosave ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
            </button>
          </div>
          {!state.settings.autosave && (
            <div className="mt-3">
              <Hint tone="warning">
                Autosave is off. Changes since the last save exist only in this window — create a backup before closing it.
              </Hint>
            </div>
          )}
          <dl className="mt-4 grid grid-cols-1 gap-3 text-[13px] sm:grid-cols-3">
            <div className="rounded-lg border border-line p-3">
              <dt className="flex items-center gap-1.5 text-xs text-muted"><HardDrive className="h-3.5 w-3.5" /> Workspace size</dt>
              <dd className="tnum mt-1 font-display text-xl font-semibold text-ink">{storageKb} KB</dd>
            </div>
            <div className="rounded-lg border border-line p-3">
              <dt className="flex items-center gap-1.5 text-xs text-muted"><Database className="h-3.5 w-3.5" /> Courses / students</dt>
              <dd className="tnum mt-1 font-display text-xl font-semibold text-ink">{state.courses.length} / {state.students.length}</dd>
            </div>
            <div className="rounded-lg border border-line p-3">
              <dt className="flex items-center gap-1.5 text-xs text-muted"><CheckCircle2 className="h-3.5 w-3.5" /> Last saved</dt>
              <dd className="mt-1 text-sm font-semibold text-ink">{savedAt ? savedAt.toLocaleTimeString('en-GB') : state.settings.autosave ? 'No changes yet' : 'Autosave off'}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-5 text-muted">
            This prototype keeps everything in this browser only. No data is uploaded anywhere. The desktop release will store data in a local database file inside the backup folder above.
          </p>
        </Panel>
      </div>

      {/* Grading scale */}
      <Panel
        padded={false}
        title="Grading scale & GPA rules"
        description="The HND grading scale is fixed by academic regulation. It is shown here for reference and is locked against editing."
        actions={<Badge tone="neutral"><Lock className="h-3 w-3" /> Locked for Admin</Badge>}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr className="border-b border-line bg-sunken text-left text-xs font-semibold uppercase tracking-wide text-muted">
                <th className="px-5 py-2.5">Grade</th>
                <th className="px-3 py-2.5">Mark range (/100)</th>
                <th className="px-3 py-2.5 text-right">Grade points</th>
                <th className="px-3 py-2.5">Remark</th>
                <th className="px-5 py-2.5">Outcome</th>
              </tr>
            </thead>
            <tbody>
              {GRADE_SCALE.map((b) => (
                <tr key={b.grade} className="border-b border-line last:border-0">
                  <td className="px-5 py-2.5"><span className={`inline-flex min-w-9 justify-center rounded-md px-2 py-0.5 font-mono text-[13px] font-semibold ${b.grade === 'F' ? 'bg-danger-soft text-danger-dark' : 'bg-primary-soft text-primary-dark'}`}>{b.grade}</span></td>
                  <td className="tnum px-3 py-2.5 text-sm">{b.range}</td>
                  <td className="tnum px-3 py-2.5 text-right text-sm font-semibold">{b.points.toFixed(1)}</td>
                  <td className="px-3 py-2.5 text-sm text-ink-soft">{b.remark}</td>
                  <td className="px-5 py-2.5">{b.pass ? <Badge tone="success">Pass</Badge> : <Badge tone="danger">Fail</Badge>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="space-y-1 border-t border-line bg-sunken px-5 py-3.5 text-[13px] leading-5 text-ink-soft">
          <p><strong>Total mark</strong> = CA (/30) + Exam (/70).</p>
          <p><strong>Quality points</strong> per course = grade points × credit value.</p>
          <p><strong>Semester GPA</strong> = Σ quality points ÷ Σ credits (courses with a complete, valid mark). Blank marks are missing and are never treated as zero.</p>
        </div>
      </Panel>

      {/* Backup & restore */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel title="Backup" description="Download a complete copy of the workspace: courses, students, marks, workflow stamps and activity.">
          <div className="rounded-xl border border-line bg-sunken p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary"><Download className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink">Create a backup file</p>
                <p className="mt-1 text-[13px] leading-5 text-ink-soft">
                  Saves a <span className="font-mono">.json</span> file ({storageKb} KB) named <span className="font-mono">ub-cot-backup-YYYY-MM-DD-HHMM.json</span> to your Downloads folder.
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button variant="primary" icon={<Download className="h-4 w-4" />} onClick={createBackup}>
                Create backup
              </Button>
              {lastBackup && (
                <span className="text-xs text-ink-soft">
                  Last backup: <span className="font-mono">{lastBackup.name}</span> · {formatDateTime(lastBackup.at.toISOString())}
                </span>
              )}
            </div>
          </div>
          <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted">
            <FolderOpen className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Planned for the desktop app: automatic daily backups into <span className="font-mono">{state.settings.backupFolder || 'your backup folder'}</span>, with the last 10 copies kept.
          </p>
        </Panel>

        <Panel title="Restore from backup" description="Replace the current workspace with a previously downloaded backup file.">
          <div className="rounded-xl border border-dashed border-line-strong bg-sunken p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-warning-soft text-warning-dark"><Upload className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink">Choose a backup file</p>
                <p className="mt-1 text-[13px] leading-5 text-ink-soft">
                  Select a <span className="font-mono">.json</span> backup created by this app. You will see what it contains and must confirm before anything is replaced.
                </p>
              </div>
            </div>
            <div className="mt-4">
              <Button icon={<Upload className="h-4 w-4" />} onClick={() => restoreInputRef.current?.click()}>
                Choose backup file…
              </Button>
              <input
                ref={restoreInputRef}
                type="file"
                accept=".json,application/json"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) void onRestoreFile(file)
                }}
              />
            </div>
          </div>
          {restoreError && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-danger-line bg-danger-soft px-3.5 py-3 text-sm text-danger-dark" role="alert">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{restoreError}</span>
            </div>
          )}
          {!pendingRestore && (
            <p className="mt-3 text-xs leading-5 text-muted">Your current data stays untouched until you confirm the restore.</p>
          )}
        </Panel>
      </div>

      {/* Demo data */}
      <Panel title="Demo data & privacy">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="max-w-2xl text-[13px] leading-6 text-ink-soft">
            <p className="flex items-start gap-2">
              <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-primary" />
              <span>
                Everything in this workspace is <strong>fictional demonstration data</strong>. Real student records from the legacy workbooks are kept separately and are never bundled with this app. Replacing demo data with real records is a deliberate, access-controlled step for the production release.
              </span>
            </p>
          </div>
          <Button variant="danger" icon={<RotateCcw className="h-4 w-4" />} onClick={() => setResetOpen(true)}>
            Reset demo data
          </Button>
        </div>
      </Panel>

      {/* Restore confirmation */}
      <Dialog
        open={pendingRestore !== null}
        title="Restore this backup?"
        description={pendingRestore ? `${pendingRestore.fileName} · created backup of ${pendingRestore.state.courses.length} courses` : undefined}
        onClose={() => setPendingRestore(null)}
        tone="warning"
        footer={
          <>
            <Button onClick={() => setPendingRestore(null)}>Cancel</Button>
            <Button variant="danger" onClick={confirmRestore}>Replace workspace with backup</Button>
          </>
        }
      >
        {pendingRestore && (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Summary label="Courses" value={pendingRestore.state.courses.length} />
              <Summary label="Students" value={pendingRestore.state.students.length} />
              <Summary label="Activity entries" value={pendingRestore.state.activity.length} />
              <Summary label="Active session" value={`${pendingRestore.state.activeSession.year}`} />
            </div>
            <ul className="mt-4 space-y-2 text-sm leading-6 text-ink-soft">
              <li className="flex gap-2"><AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-warning" /> All current marks, approvals, publications, settings and activity in this browser will be <strong>replaced</strong>.</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-success" /> The undo history is cleared. Create a backup of the current workspace first if you might want it back.</li>
            </ul>
          </>
        )}
      </Dialog>

      {/* Reset confirmation */}
      <Dialog
        open={resetOpen}
        title="Reset all demo data?"
        description="This restores the original fictional demo workspace."
        onClose={() => setResetOpen(false)}
        tone="danger"
        footer={
          <>
            <Button onClick={() => setResetOpen(false)}>Cancel</Button>
            <Button
              variant="danger"
              onClick={() => {
                resetDemo()
                setResetOpen(false)
                setDraft({
                  institution: state.settings.institution,
                  currentUser: state.settings.currentUser,
                  backupFolder: state.settings.backupFolder,
                })
              }}
            >
              Reset everything
            </Button>
          </>
        }
      >
        <p className="text-sm leading-6 text-ink-soft">
          Every course, student, mark, approval, publication, activity entry and setting you changed will be replaced by the original demo data. This cannot be undone unless you created a backup first.
        </p>
      </Dialog>
    </div>
  )
}

function Summary({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-line bg-sunken p-3">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="tnum mt-1 truncate font-display text-lg font-semibold text-ink">{value}</p>
    </div>
  )
}
