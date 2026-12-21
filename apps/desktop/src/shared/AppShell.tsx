import React, { useMemo, useState } from 'react'
import {
  ArrowLeftRight,
  BarChart3,
  BookOpen,
  Building2,
  CalendarRange,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Loader2,
  Menu,
  MessageSquareText,
  PenLine,
  RefreshCw,
  Settings,
  Undo2,
  Users,
  X,
  AlertTriangle,
  Info,
  XCircle,
} from 'lucide-react'
import { twMerge } from 'tailwind-merge'
import { formatTime, stageFor, statusFor, useStore, workflowFor } from './store'
import type { NavKey } from './types'

type NavItem = { key: NavKey; label: string; icon: React.ReactNode; badge?: number; badgeTone?: 'danger' | 'info' }

const NAV_GROUPS: { label: string; keys: NavKey[] }[] = [
  { label: 'Overview', keys: ['dashboard', 'sessions'] },
  { label: 'Records', keys: ['students', 'departments', 'courses'] },
  { label: 'Results', keys: ['mark-entry', 'results', 'reports'] },
  { label: 'Tools', keys: ['import-export', 'communication', 'settings', 'help'] },
]

export const NAV_LABELS: Record<NavKey, string> = {
  dashboard: 'Dashboard',
  sessions: 'Academic Sessions',
  students: 'Students',
  departments: 'Departments & Programmes',
  courses: 'Courses',
  'mark-entry': 'Mark Entry',
  results: 'Results & Transcripts',
  reports: 'Reports & Statistics',
  'import-export': 'Import & Export',
  communication: 'Communication',
  settings: 'Settings',
  help: 'Help & Support',
}

const NAV_ICONS: Record<NavKey, React.ReactNode> = {
  dashboard: <LayoutDashboard className="h-[18px] w-[18px]" />,
  sessions: <CalendarRange className="h-[18px] w-[18px]" />,
  students: <Users className="h-[18px] w-[18px]" />,
  departments: <Building2 className="h-[18px] w-[18px]" />,
  courses: <BookOpen className="h-[18px] w-[18px]" />,
  'mark-entry': <PenLine className="h-[18px] w-[18px]" />,
  results: <ClipboardCheck className="h-[18px] w-[18px]" />,
  reports: <BarChart3 className="h-[18px] w-[18px]" />,
  'import-export': <ArrowLeftRight className="h-[18px] w-[18px]" />,
  communication: <MessageSquareText className="h-[18px] w-[18px]" />,
  settings: <Settings className="h-[18px] w-[18px]" />,
  help: <HelpCircle className="h-[18px] w-[18px]" />,
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { state, nav, go } = useStore()

  const items = useMemo(() => {
    const map = new Map<NavKey, NavItem>()
    for (const key of Object.keys(NAV_LABELS) as NavKey[]) {
      map.set(key, { key, label: NAV_LABELS[key], icon: NAV_ICONS[key] })
    }
    let attention = 0
    let inReview = 0
    for (const course of state.courses) {
      const marksheet = state.marksheets[course.code] ?? []
      const wf = workflowFor(state, course.code)
      const status = statusFor(marksheet, wf)
      if (status === 'Needs Attention') attention += 1
      const stage = stageFor(marksheet, wf)
      if (stage === 'Review' || stage === 'Validation') inReview += 1
    }
    const entry = map.get('mark-entry')
    if (entry && attention > 0) {
      entry.badge = attention
      entry.badgeTone = 'danger'
    }
    const results = map.get('results')
    if (results && inReview > 0) {
      results.badge = inReview
      results.badgeTone = 'info'
    }
    return map
  }, [state])

  return (
    <div className="flex h-full flex-col bg-navy text-white">
      <div className="flex items-center gap-3 px-5 pb-5 pt-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
          <GraduationCap className="h-5 w-5 text-white" aria-hidden />
        </div>
        <div className="min-w-0">
          <p className="font-display text-[17px] font-bold leading-5 tracking-tight">Academic Results Manager</p>
          <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-white/55">UB COT · HND Programme</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Main navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mt-4 first:mt-1">
            <p className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/40">{group.label}</p>
            <ul className="space-y-0.5">
              {group.keys.map((key) => {
                const item = items.get(key)!
                const active = nav === key
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => {
                        go(key)
                        onNavigate?.()
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={twMerge(
                        'group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors duration-150',
                        active
                          ? 'bg-white/12 text-white ring-1 ring-inset ring-white/10'
                          : 'text-white/70 hover:bg-white/[0.07] hover:text-white',
                      )}
                    >
                      {active && <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary-line" aria-hidden />}
                      <span className={active ? 'text-white' : 'text-white/60 group-hover:text-white'}>{item.icon}</span>
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      {item.badge !== undefined && (
                        <span
                          className={twMerge(
                            'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold',
                            item.badgeTone === 'danger' ? 'bg-danger text-white' : 'bg-primary-line text-primary-dark',
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="mx-3 mb-4 rounded-xl bg-white/[0.06] p-3.5 text-xs leading-5 text-white/65 ring-1 ring-inset ring-white/10">
        <p className="font-semibold text-white/90">Demonstration workspace</p>
        <p className="mt-0.5">All student names, marks and sessions are fictional. Nothing here is an official result.</p>
        <p className="mt-2 text-[11px] text-white/40">Prototype v0.1.0</p>
      </div>
    </div>
  )
}

function SaveIndicator() {
  const { saveState, savedAt, state, go } = useStore()
  if (!state.settings.autosave) {
    return (
      <button
        type="button"
        onClick={() => go('settings')}
        className="hidden items-center gap-1.5 rounded-lg border border-warning-line bg-warning-soft px-2.5 py-1.5 text-xs font-medium text-warning-dark sm:inline-flex"
        title="Autosave is turned off. Create a backup from Settings."
      >
        <AlertTriangle className="h-3.5 w-3.5" />
        Autosave off
      </button>
    )
  }
  if (saveState === 'saving') {
    return (
      <span className="hidden items-center gap-1.5 text-xs font-medium text-muted sm:inline-flex" aria-live="polite">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        Saving…
      </span>
    )
  }
  return (
    <span className="hidden items-center gap-1.5 text-xs font-medium text-success-dark sm:inline-flex" aria-live="polite" title="Changes are saved automatically on this computer">
      <CheckCircle2 className="h-3.5 w-3.5 text-success" />
      {saveState === 'unsaved' ? 'Unsaved changes' : savedAt ? `All changes saved · ${formatTime(savedAt)}` : 'Autosave on'}
    </span>
  )
}

function ToastStack() {
  const { toasts, dismissToast } = useStore()
  if (toasts.length === 0) return null
  const styles = {
    info: { wrap: 'border-primary-line bg-surface', icon: <Info className="h-4 w-4 text-primary" /> },
    success: { wrap: 'border-success-line bg-surface', icon: <CheckCircle2 className="h-4 w-4 text-success" /> },
    warning: { wrap: 'border-warning-line bg-surface', icon: <AlertTriangle className="h-4 w-4 text-warning" /> },
    danger: { wrap: 'border-danger-line bg-surface', icon: <XCircle className="h-4 w-4 text-danger" /> },
  }
  return (
    <div className="no-print pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-4 py-3 shadow-lg ${styles[t.tone].wrap}`}>
          <span className="mt-0.5 shrink-0">{styles[t.tone].icon}</span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">{t.title}</p>
            {t.body && <p className="mt-0.5 text-[13px] leading-5 text-ink-soft">{t.body}</p>}
          </div>
          <button type="button" onClick={() => dismissToast(t.id)} className="rounded p-0.5 text-muted hover:bg-sunken hover:text-ink" aria-label="Dismiss notification">
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { nav, state, canUndo, undo } = useStore()
  const [mobileOpen, setMobileOpen] = useState(false)
  const period = `${state.activeSession.semester} · ${state.activeSession.year}`

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Desktop sidebar */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-navy/50" onClick={() => setMobileOpen(false)} aria-hidden />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl">
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="no-print sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur md:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-ink-soft hover:bg-sunken lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-muted">
              {state.settings.institution} <span className="mx-1.5 text-line-strong">/</span>
              <span className="text-ink-soft">{NAV_LABELS[nav]}</span>
            </p>
          </div>

          <span className="hidden items-center gap-2 rounded-full border border-line bg-sunken px-3 py-1.5 text-xs font-medium text-ink-soft md:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden />
            {period}
          </span>

          {canUndo && (
            <ButtonGhostUndo onClick={undo} />
          )}

          <SaveIndicator />

          <div className="flex items-center gap-2 border-l border-line pl-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-xs font-semibold text-white" title={state.settings.currentUser}>
              AA
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-6 md:px-7 md:py-8">{children}</main>
      </div>

      <ToastStack />
    </div>
  )
}

function ButtonGhostUndo({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-2.5 text-xs font-medium text-ink-soft transition-colors hover:bg-sunken"
      title="Undo the last marks change"
    >
      <Undo2 className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">Undo</span>
    </button>
  )
}

export function GlobalRefreshHint() {
  const { state } = useStore()
  return <RefreshCw className="hidden h-4 w-4" aria-hidden data-session={state.activeSession.year} />
}
