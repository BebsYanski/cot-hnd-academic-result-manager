import React, { useState } from 'react'
import {
  LayoutDashboard,
  CalendarRange,
  Users,
  Building2,
  BookOpen,
  PenLine,
  FileText,
  BarChart3,
  FileSpreadsheet,
  Send,
  Settings,
  LifeBuoy,
  Bell,
  CloudCheck,
  HelpCircle,
  ChevronsLeft,
  ChevronsRight,
  Menu,
  X,
  GraduationCap,
  ChevronDown,
} from 'lucide-react'
import { SESSION } from './data'

export type NavKey =
  | 'dashboard'
  | 'sessions'
  | 'students'
  | 'departments'
  | 'courses'
  | 'marks'
  | 'results'
  | 'reports'
  | 'import'
  | 'communication'
  | 'settings'
  | 'help'

export const NAV: { key: NavKey; label: string; icon: React.ElementType; group: 'work' | 'records' | 'system' }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'work' },
  { key: 'marks', label: 'Mark Entry', icon: PenLine, group: 'work' },
  { key: 'results', label: 'Results & Transcripts', icon: FileText, group: 'work' },
  { key: 'reports', label: 'Reports & Statistics', icon: BarChart3, group: 'work' },
  { key: 'sessions', label: 'Academic Sessions', icon: CalendarRange, group: 'records' },
  { key: 'students', label: 'Students', icon: Users, group: 'records' },
  { key: 'departments', label: 'Departments & Programmes', icon: Building2, group: 'records' },
  { key: 'courses', label: 'Courses', icon: BookOpen, group: 'records' },
  { key: 'import', label: 'Import & Export', icon: FileSpreadsheet, group: 'system' },
  { key: 'communication', label: 'Communication', icon: Send, group: 'system' },
  { key: 'settings', label: 'Settings', icon: Settings, group: 'system' },
  { key: 'help', label: 'Help & Support', icon: LifeBuoy, group: 'system' },
]

const GROUPS = [
  { key: 'work', label: 'Results work' },
  { key: 'records', label: 'Academic records' },
  { key: 'system', label: 'Tools' },
] as const

type Props = {
  active: NavKey
  onNavigate?: (key: NavKey) => void
  children: React.ReactNode
  /** Badge counts shown beside nav items. */
  counts?: Partial<Record<NavKey, number>>
}

export function AppShell({ active, onNavigate, children, counts = { marks: 3, results: 2 } }: Props) {
  const [collapsed, setCollapsed] = useState(false)
  const [drawer, setDrawer] = useState(false)

  const nav = (isDrawer: boolean) => (
    <nav aria-label="Main" className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
      {GROUPS.map((g) => (
        <div key={g.key} className="flex flex-col gap-0.5">
          {(!collapsed || isDrawer) && (
            <p className="px-3 pb-1.5 text-xs font-medium text-nav-text/70">{g.label}</p>
          )}
          {NAV.filter((n) => n.group === g.key).map((n) => {
            const Icon = n.icon
            const on = n.key === active
            const count = counts[n.key]
            return (
              <button
                key={n.key}
                title={collapsed && !isDrawer ? n.label : undefined}
                onClick={() => {
                  onNavigate?.(n.key)
                  setDrawer(false)
                }}
                aria-current={on ? 'page' : undefined}
                className={`group relative flex h-10 items-center gap-3 rounded-lg px-3 text-left text-sm transition-colors duration-150 ${
                  on ? 'bg-nav-raised font-medium text-white' : 'text-nav-text hover:bg-nav-raised/60 hover:text-white'
                } ${collapsed && !isDrawer ? 'justify-center px-0' : ''}`}
              >
                {on && <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-white" aria-hidden />}
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {(!collapsed || isDrawer) && <span className="min-w-0 flex-1 truncate">{n.label}</span>}
                {(!collapsed || isDrawer) && count ? (
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white tabular">{count}</span>
                ) : null}
              </button>
            )
          })}
        </div>
      ))}
    </nav>
  )

  const brand = (
    <div className="flex h-16 shrink-0 items-center gap-3 border-b border-nav-line px-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-nav">
        <GraduationCap className="h-5 w-5" />
      </div>
      {!collapsed && (
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-semibold text-white">Academic Results Manager</p>
          <p className="truncate text-xs text-nav-text">College of Technology · UB</p>
        </div>
      )}
    </div>
  )

  return (
    <div className="flex h-screen w-full overflow-hidden bg-canvas text-ink">
      {/* Sidebar, desktop */}
      <aside
        className={`hidden shrink-0 flex-col bg-nav lg:flex ${collapsed ? 'w-[72px]' : 'w-64'}`}
      >
        {brand}
        {nav(false)}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="flex h-12 shrink-0 items-center gap-2 border-t border-nav-line px-5 text-[13px] text-nav-text hover:text-white"
        >
          {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
          {!collapsed && 'Collapse menu'}
        </button>
      </aside>

      {/* Drawer, small screens */}
      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-nav">
            <div className="flex items-center justify-between pr-2">
              {brand}
              <button onClick={() => setDrawer(false)} className="rounded-lg p-2 text-nav-text hover:text-white" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            {nav(true)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-line bg-surface px-4 md:px-6">
          <button
            className="rounded-lg p-2 text-ink-soft hover:bg-sunken lg:hidden"
            onClick={() => setDrawer(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            onClick={() => onNavigate?.('sessions')}
            className="flex min-w-0 items-center gap-3 rounded-lg border border-line px-3 py-1.5 text-left hover:bg-sunken"
          >
            <CalendarRange className="h-4 w-4 shrink-0 text-primary" />
            <span className="min-w-0 leading-tight">
              <span className="block text-[11px] text-muted">Working in</span>
              <span className="block truncate text-sm font-semibold text-ink">
                {SESSION.year} · {SESSION.semester}
              </span>
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted" />
          </button>

          <div className="ml-auto flex items-center gap-1 md:gap-2">
            <button
              onClick={() => onNavigate?.('settings')}
              className="hidden items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-success hover:bg-success-soft md:flex"
            >
              <CloudCheck className="h-4 w-4" />
              <span className="whitespace-nowrap font-medium">Backed up 12 min ago</span>
            </button>
            <button
              onClick={() => onNavigate?.('help')}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-ink-soft hover:bg-sunken"
            >
              <HelpCircle className="h-[18px] w-[18px]" />
              <span className="hidden sm:inline">Help</span>
            </button>
            <button className="relative rounded-lg p-2 text-ink-soft hover:bg-sunken" aria-label="Notifications, 3 unread">
              <Bell className="h-[18px] w-[18px]" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger ring-2 ring-surface" />
            </button>
            <div className="ml-1 flex items-center gap-2.5 border-l border-line pl-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-nav text-xs font-semibold text-white">JM</div>
              <div className="hidden leading-tight xl:block">
                <p className="text-sm font-medium text-ink">J. Megoze</p>
                <p className="text-xs text-muted">Results Administrator</p>
              </div>
            </div>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
