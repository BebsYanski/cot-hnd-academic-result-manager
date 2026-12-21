import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  canApprove,
  canSubmitForReview,
  deriveEntryStatus,
  deriveResultStage,
  evaluateMark,
  summariseEvaluations,
  type EntryStatus as CoreEntryStatus,
  type ResultStage,
} from '@srm/core'
import { createInitialState, isAppState, STORAGE_KEY } from './demoData'
import type {
  ActivityEntry,
  AppState,
  MarkRow,
  NavKey,
  RouteParams,
  StampKind,
  Toast,
  ToastTone,
  WorkflowRecord,
} from './types'

/* ------------------------------------------------------------------ */
/* Pure helpers derived from the shared domain core                    */
/* ------------------------------------------------------------------ */

export type MarkCounts = { registered: number; complete: number; missing: number; invalid: number }

export function countsFor(marksheet: MarkRow[]): MarkCounts {
  const summary = summariseEvaluations(marksheet.map((r) => evaluateMark({ ca: r.ca, exam: r.exam })))
  return { registered: summary.total, complete: summary.complete, missing: summary.missing, invalid: summary.invalid }
}

export function workflowFor(state: AppState, code: string): WorkflowRecord {
  return state.workflow[code] ?? { submitted: false, approved: false, published: false, stamps: {} }
}

export function statusFor(marksheet: MarkRow[], wf: WorkflowRecord): CoreEntryStatus {
  return deriveEntryStatus({ ...countsFor(marksheet), submitted: wf.submitted, approved: wf.approved })
}

export function stageFor(marksheet: MarkRow[], wf: WorkflowRecord): ResultStage {
  const counts = countsFor(marksheet)
  return deriveResultStage({
    allMarksComplete: counts.registered > 0 && counts.missing === 0 && counts.invalid === 0,
    hasInvalidMarks: counts.invalid > 0,
    submittedForReview: wf.submitted,
    approved: wf.approved,
    published: wf.published,
  })
}

export function formatDateTime(iso: string | undefined): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function formatTime(d: Date): string {
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const seconds = Math.max(0, Math.round((Date.now() - then) / 1000))
  if (seconds < 60) return 'just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`
  const days = Math.round(hours / 24)
  if (days < 14) return `${days} day${days === 1 ? '' : 's'} ago`
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

type StoreValue = {
  state: AppState
  nav: NavKey
  params: RouteParams
  go: (nav: NavKey, params?: RouteParams) => void
  update: (updater: (prev: AppState) => AppState, activity?: string) => void
  setMarks: (courseCode: string, rows: MarkRow[], activity: string) => void
  /** Snapshot the marksheet for undo before a cell-editing session begins. */
  beginMarksEdit: (courseCode: string, label: string) => void
  /** Update marks during a cell-editing session (no undo snapshot, no activity). */
  editMarks: (courseCode: string, rows: MarkRow[]) => void
  /** Record an activity line (for debounced cell edits). */
  logActivity: (what: string) => void
  undo: () => void
  canUndo: boolean
  /** Increments every time an undo happens, so editing surfaces can start a fresh undo step. */
  undoNonce: number
  savedAt: Date | null
  saveState: 'saved' | 'saving' | 'unsaved'
  toasts: Toast[]
  notify: (tone: ToastTone, title: string, body?: string) => void
  dismissToast: (id: number) => void
  submitCourse: (code: string) => boolean
  approveCourse: (code: string) => boolean
  publishCourse: (code: string) => boolean
  replaceState: (next: AppState, message?: string) => void
  resetDemo: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

function newActivity(what: string, who: string): ActivityEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    who,
    what,
    at: new Date().toISOString(),
  }
}

function loadInitial(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (isAppState(parsed)) return parsed
      window.localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // Corrupt or unavailable storage: fall back to clean demo data.
  }
  return createInitialState()
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(loadInitial)
  const stateRef = useRef(state)
  stateRef.current = state

  const [nav, setNav] = useState<NavKey>('dashboard')
  const [params, setParams] = useState<RouteParams>({})

  const [savedAt, setSavedAt] = useState<Date | null>(null)
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'unsaved'>('saved')
  const mountedRef = useRef(false)

  const undoStack = useRef<{ marksheets: Record<string, MarkRow[]>; label: string }[]>([])
  const [undoDepth, setUndoDepth] = useState(0)
  const [undoNonce, setUndoNonce] = useState(0)

  const [toasts, setToasts] = useState<Toast[]>([])
  const toastSeq = useRef(1)

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const notify = useCallback(
    (tone: ToastTone, title: string, body?: string) => {
      const id = toastSeq.current++
      setToasts((prev) => [...prev.slice(-3), { id, tone, title, body }])
      window.setTimeout(() => dismissToast(id), tone === 'danger' ? 8000 : 5000)
    },
    [dismissToast],
  )

  /* Autosave: every state change is written to local storage after a short debounce. */
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true
      return
    }
    if (!state.settings.autosave) {
      setSaveState('unsaved')
      return
    }
    setSaveState('saving')
    const handle = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
        setSavedAt(new Date())
        setSaveState('saved')
      } catch {
        setSaveState('unsaved')
      }
    }, 450)
    return () => window.clearTimeout(handle)
  }, [state])

  // Warn if the user closes the window while autosave is off and changes are unsaved.
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (!stateRef.current.settings.autosave) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [])

  const go = useCallback((next: NavKey, nextParams: RouteParams = {}) => {
    setNav(next)
    setParams(nextParams)
    window.scrollTo({ top: 0 })
  }, [])

  const update = useCallback((updater: (prev: AppState) => AppState, activity?: string) => {
    setState((prev) => {
      const next = updater(prev)
      if (next === prev) return prev
      if (!activity) return next
      return { ...next, activity: [newActivity(activity, next.settings.currentUser), ...next.activity].slice(0, 40) }
    })
  }, [])

  const setMarks = useCallback((courseCode: string, rows: MarkRow[], activity: string) => {
    setState((prev) => {
      const current = prev.marksheets[courseCode] ?? []
      if (JSON.stringify(current) === JSON.stringify(rows)) return prev
      // Remember the previous marks so the change can be undone.
      undoStack.current = [...undoStack.current.slice(-39), { marksheets: structuredClone(prev.marksheets), label: activity }]
      setUndoDepth(undoStack.current.length)
      return {
        ...prev,
        marksheets: { ...prev.marksheets, [courseCode]: rows },
        activity: [newActivity(activity, prev.settings.currentUser), ...prev.activity].slice(0, 40),
      }
    })
  }, [])

  const beginMarksEdit = useCallback((courseCode: string, label: string) => {
    undoStack.current = [...undoStack.current.slice(-39), { marksheets: structuredClone(stateRef.current.marksheets), label }]
    setUndoDepth(undoStack.current.length)
    void courseCode
  }, [])

  const editMarks = useCallback((courseCode: string, rows: MarkRow[]) => {
    setState((prev) => {
      const current = prev.marksheets[courseCode] ?? []
      if (JSON.stringify(current) === JSON.stringify(rows)) return prev
      return { ...prev, marksheets: { ...prev.marksheets, [courseCode]: rows } }
    })
  }, [])

  const logActivity = useCallback((what: string) => {
    setState((prev) => ({
      ...prev,
      activity: [newActivity(what, prev.settings.currentUser), ...prev.activity].slice(0, 40),
    }))
  }, [])

  const undo = useCallback(() => {
    const last = undoStack.current.pop()
    if (!last) return
    setUndoDepth(undoStack.current.length)
    setUndoNonce((n) => n + 1)
    setState((prev) => ({
      ...prev,
      marksheets: last.marksheets,
      activity: [newActivity(`undid: ${last.label}`, prev.settings.currentUser), ...prev.activity].slice(0, 40),
    }))
    notify('info', 'Change undone', last.label)
  }, [notify])

  const advance = useCallback(
    (code: string, kind: StampKind): boolean => {
      const current = stateRef.current
      const wf = workflowFor(current, code)
      const marksheet = current.marksheets[code] ?? []
      const counts = countsFor(marksheet)
      const course = current.courses.find((c) => c.code === code)
      const label = `${code}${course ? ` ${course.title}` : ''}`

      if (kind === 'submitted') {
        if (wf.submitted) return false
        if (!canSubmitForReview(counts)) {
          notify('danger', 'Cannot submit for review', 'Every registered student needs a valid CA and exam mark first.')
          return false
        }
      }
      if (kind === 'approved') {
        if (!wf.submitted || wf.approved || !canApprove(counts)) {
          notify('danger', 'Cannot approve yet', 'Submit the complete marksheet for review first.')
          return false
        }
      }
      if (kind === 'published') {
        if (!wf.approved || wf.published) {
          notify('danger', 'Cannot publish yet', 'Only approved results can be published.')
          return false
        }
      }

      const at = new Date().toISOString()
      const actor = current.settings.currentUser
      const nextWf: WorkflowRecord = {
        submitted: wf.submitted || kind === 'submitted' || kind === 'approved' || kind === 'published',
        approved: wf.approved || kind === 'approved' || kind === 'published',
        published: wf.published || kind === 'published',
        stamps: { ...wf.stamps, [kind]: { by: actor, at } },
      }
      const verb = kind === 'submitted' ? 'submitted for review' : kind === 'approved' ? 'approved' : 'published'
      setState((prev) => ({
        ...prev,
        workflow: { ...prev.workflow, [code]: nextWf },
        activity: [newActivity(`${verb} ${label}`, prev.settings.currentUser), ...prev.activity].slice(0, 40),
      }))
      notify(
        'success',
        kind === 'submitted' ? 'Submitted for review' : kind === 'approved' ? 'Results approved' : 'Results published',
        `${label} — ${formatDateTime(at)}`,
      )
      return true
    },
    [notify],
  )

  const submitCourse = useCallback((code: string) => advance(code, 'submitted'), [advance])
  const approveCourse = useCallback((code: string) => advance(code, 'approved'), [advance])
  const publishCourse = useCallback((code: string) => advance(code, 'published'), [advance])

  const replaceState = useCallback(
    (next: AppState, message?: string) => {
      undoStack.current = []
      setUndoDepth(0)
      setState(next)
      if (message) notify('success', message)
    },
    [notify],
  )

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
    undoStack.current = []
    setUndoDepth(0)
    setState(createInitialState())
    notify('info', 'Demo data restored', 'All local changes were replaced with the original fictional demo data.')
  }, [notify])

  const value = useMemo<StoreValue>(
    () => ({
      state,
      nav,
      params,
      go,
      update,
      setMarks,
      beginMarksEdit,
      editMarks,
      logActivity,
      undo,
      canUndo: undoDepth > 0,
      undoNonce,
      savedAt,
      saveState,
      toasts,
      notify,
      dismissToast,
      submitCourse,
      approveCourse,
      publishCourse,
      replaceState,
      resetDemo,
    }),
    [state, nav, params, go, update, setMarks, beginMarksEdit, editMarks, logActivity, undo, undoDepth, undoNonce, savedAt, saveState, toasts, notify, dismissToast, submitCourse, approveCourse, publishCourse, replaceState, resetDemo],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}
