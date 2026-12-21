import React, { useState } from 'react'
import {
  LayoutDashboard,
  CalendarRange,
  Users,
  Building2,
  BookOpen,
  PencilLine,
  FileCheck2,
  BarChart3,
  FileSpreadsheet,
  Send,
  Settings,
  LifeBuoy,
  Bell,
  CloudCheck,
  ChevronDown,
  Menu,
  X,
  GraduationCap,
  CircleHelp,
} from 'lucide-react'

export type NavKey =
  | 'dashboard'
  | 'sessions'
  | 'students'
  | 'departments'
  | 'courses'
  | 'marks'
  | 'results'
  | 'transcript'
  | 'reports'
  | 'import'
  | 'communication'
  | 'settings'
  | 'help'

type Props = {
  active: NavKey
  onNavigate?: (key: NavKey) => void
  children: React.ReactNode
  /** Badge counts shown beside nav items */
  badges?: Partial<Record<NavKey, number>>
}

export function Shell({ active, onNavigate, children, badges = { marks: 3, results: 2 } }: Props) {
  const [drawer, setDrawer] = useState(false)
  const go = (k: NavKey) => {
    setDrawer(false)
    onNavigate?.(k)
  }
  const current = active === 'transcript' ? 'results' : active

  return (
    <div className="flex h-screen w-full overflow-hidden bg-canvas font-sans text-ink">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-navy lg:flex">
        <Brand />
        <Nav current={current} go={go} badges={badges} />
      </aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="absolute inset-0 bg-navy/50" onClick={() => setDrawer(false)} />
          <aside className="relative flex w-64 flex-col bg-navy">
            <button
              onClick={() => setDrawer(false)}
              className="absolute right-3 top-4 rounded-md p-1.5 text-navy-text hover:bg-navy-3 hover:text-white"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
            <Brand />
            <Nav current={current} go={go} badges={badges} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-line bg-surface px-4 sm:px-6">
          <button
            onClick={() => setDrawer(true)}
            className="rounded-md p-2 text-muted hover:bg-canvas lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>

          <button
            onClick={() => go('sessions')}
            className="flex min-w-0 items-center gap-3 rounded-lg border border-line px-3 py-1.5 text-left transition-colors hover:border-line-strong hover:bg-canvas"
          >
            <CalendarRange size={18} className="shrink-0 text-primary" />
            <span className="min-w-0">
              <span className="block text-[11px] font-medium leading-tight text-muted">Working in</span>
              <span className="block truncate text-sm font-semibold leading-tight">
                2024/2025 · First Semester
              </span>
            </span>
            <ChevronDown size={16} className="shrink-0 text-subtle" />
          </button>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => go('settings')}
              className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm text-success transition-colors hover:bg-success-soft md:flex"
              title="Last backup: today at 09:42"
            >
              <CloudCheck size={18} />
              <span className="font-medium whitespace-nowrap">Backed up 12 min ago</span>
            </button>
            <button
              onClick={() => go('help')}
              className="rounded-lg p-2 text-muted transition-colors hover:bg-canvas hover:text-ink"
              aria-label="Help"
            >
              <CircleHelp size={20} />
            </button>
            <button
              className="relative rounded-lg p-2 text-muted transition-colors hover:bg-canvas hover:text-ink"
              aria-label="Notifications, 4 unread"
            >
              <Bell size={20} />
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
                4
              </span>
            </button>
            <div className="ml-1 flex items-center gap-2.5 border-l border-line pl-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-sm font-semibold text-white">
                MM
              </span>
              <span className="hidden leading-tight xl:block">
                <span className="block text-sm font-semibold">Mr. Megoze</span>
                <span className="block text-xs text-muted">Results Administrator</span>
              </span>
            </div>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}

function Brand() {
  return (
    <div className="flex h-16 shrink-0 items-center gap-3 border-b border-navy-3 px-5">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-navy">
        <GraduationCap size={20} />
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-semibold text-white">Academic Results</span>
        <span className="block text-xs text-navy-text">College of Technology · UB</span>
      </span>
    </div>
  )
}

function Nav({
  current,
  go,
  badges,
}: {
  current: NavKey
  go: (k: NavKey) => void
  badges: Partial<Record<NavKey, number>>
}) {
  return (
    <nav className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-4" aria-label="Main">
      {NAV.map((group, gi) => (
        <div key={gi} className={gi > 0 ? 'mt-5' : ''}>
          {group.label && (
            <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-navy-text/70">
              {group.label}
            </div>
          )}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const on = current === item.key
              const Icon = item.icon
              return (
                <li key={item.key}>
                  <button
                    onClick={() => go(item.key)}
                    aria-current={on ? 'page' : undefined}
                    className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-[14px] transition-colors ${
                      on ? 'bg-white text-navy font-semibold' : 'text-navy-text hover:bg-navy-2 hover:text-white'
                    }`}
                  >
                    <Icon size={18} className="shrink-0" />
                    <span className="flex-1 whitespace-nowrap">{item.label}</span>
                    {badges[item.key] ? (
                      <span
                        className={`rounded-full px-1.5 text-[11px] font-bold ${
                          on ? 'bg-warning-soft text-warning' : 'bg-warning-strong text-navy'
                        }`}
                      >
                        {badges[item.key]}
                      </span>
                    ) : null}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

const NAV: { label?: string; items: { key: NavKey; label: string; icon: typeof Users }[] }[] = [
  { items: [{ key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }] },
  {
    label: 'Records',
    items: [
      { key: 'sessions', label: 'Academic Sessions', icon: CalendarRange },
      { key: 'students', label: 'Students', icon: Users },
      { key: 'departments', label: 'Departments & Programmes', icon: Building2 },
      { key: 'courses', label: 'Courses', icon: BookOpen },
    ],
  },
  {
    label: 'Results',
    items: [
      { key: 'marks', label: 'Mark Entry', icon: PencilLine },
      { key: 'results', label: 'Results & Transcripts', icon: FileCheck2 },
      { key: 'reports', label: 'Reports & Statistics', icon: BarChart3 },
    ],
  },
  {
    label: 'Data',
    items: [
      { key: 'import', label: 'Import & Export', icon: FileSpreadsheet },
      { key: 'communication', label: 'Communication', icon: Send },
    ],
  },
  {
    label: 'System',
    items: [
      { key: 'settings', label: 'Settings & Backup', icon: Settings },
      { key: 'help', label: 'Help & Support', icon: LifeBuoy },
    ],
  },
]
