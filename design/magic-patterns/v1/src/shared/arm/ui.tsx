import React from 'react'
import { ChevronDown, Info } from 'lucide-react'

/* ---------- Page header ---------- */
export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string
  description?: string
  actions?: React.ReactNode
  eyebrow?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="mb-1 text-sm text-muted">{eyebrow}</div>}
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-[15px] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

/* ---------- Button ---------- */
type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success'
const VARIANTS: Record<BtnVariant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-hover border border-primary hover:border-primary-hover',
  secondary: 'bg-surface text-ink border border-line-strong hover:bg-canvas',
  ghost: 'text-primary hover:bg-primary-soft border border-transparent',
  danger: 'bg-danger text-white border border-danger hover:brightness-95',
  success: 'bg-success text-white border border-success hover:brightness-95',
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  className = '',
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: BtnVariant
  size?: 'sm' | 'md' | 'lg'
  icon?: React.ReactNode
}) {
  const sz = size === 'sm' ? 'h-8 px-3 text-[13px]' : size === 'lg' ? 'h-12 px-5 text-base' : 'h-10 px-4 text-sm'
  return (
    <button
      {...rest}
      className={`inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold transition-[background-color,border-color,filter,transform] duration-150 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${sz} ${VARIANTS[variant]} ${className}`}
    >
      {icon}
      {children}
    </button>
  )
}

/* ---------- Status badge ---------- */
export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'navy'
const TONES: Record<Tone, string> = {
  neutral: 'bg-canvas text-muted border-line',
  info: 'bg-primary-soft text-primary border-primary/20',
  success: 'bg-success-soft text-success border-success/20',
  warning: 'bg-warning-soft text-warning border-warning-strong/30',
  danger: 'bg-danger-soft text-danger border-danger/20',
  navy: 'bg-navy text-white border-navy',
}
const DOT: Record<Tone, string> = {
  neutral: 'bg-subtle',
  info: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning-strong',
  danger: 'bg-danger',
  navy: 'bg-white',
}

export function Badge({ tone = 'neutral', children, dot = true }: { tone?: Tone; children: React.ReactNode; dot?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONES[tone]}`}>
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT[tone]}`} />}
      {children}
    </span>
  )
}

export const STATUS_TONE: Record<string, Tone> = {
  'Not Started': 'neutral',
  'In Progress': 'info',
  Completed: 'success',
  'Needs Attention': 'warning',
  'Submitted for Review': 'info',
  Approved: 'success',
  Published: 'navy',
  Draft: 'neutral',
  Active: 'success',
  Closed: 'neutral',
  Archived: 'neutral',
  Enrolled: 'success',
  Suspended: 'danger',
  Deferred: 'warning',
  Graduated: 'info',
  'Possible duplicate': 'warning',
}

export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={STATUS_TONE[status] ?? 'neutral'}>{status}</Badge>
}

/* ---------- Picker (looks like a select) ---------- */
export function Picker({
  label,
  value,
  options,
  onChange,
  className = '',
}: {
  label: string
  value: string
  options: string[]
  onChange?: (v: string) => void
  className?: string
}) {
  return (
    <label className={`flex min-w-0 flex-col gap-1 ${className}`}>
      <span className="text-xs font-semibold text-muted">{label}</span>
      <span className="relative">
        <select
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          className="h-10 w-full min-w-0 appearance-none truncate rounded-lg border border-line-strong bg-surface pl-3 pr-9 text-sm font-medium text-ink transition-colors hover:border-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-subtle" />
      </span>
    </label>
  )
}

/* ---------- Progress bar ---------- */
export function Progress({ value, tone = 'info', className = '' }: { value: number; tone?: 'info' | 'success' | 'warning'; className?: string }) {
  const c = tone === 'success' ? 'bg-success' : tone === 'warning' ? 'bg-warning-strong' : 'bg-primary'
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-line ${className}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full ${c}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

/* ---------- Panel ---------- */
export function Panel({
  title,
  description,
  actions,
  children,
  className = '',
  bodyClassName = 'p-5',
}: {
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  children: React.ReactNode
  className?: string
  bodyClassName?: string
}) {
  return (
    <section className={`rounded-xl border border-line bg-surface ${className}`}>
      {(title || actions) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            {title && <h2 className="text-base font-semibold text-ink">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  )
}

/* ---------- Helpful tip ---------- */
export function Tip({ children, tone = 'info' }: { children: React.ReactNode; tone?: 'info' | 'warning' | 'success' | 'danger' }) {
  const t = {
    info: 'bg-primary-soft text-ink border-primary/15',
    warning: 'bg-warning-soft text-ink border-warning-strong/30',
    success: 'bg-success-soft text-ink border-success/20',
    danger: 'bg-danger-soft text-ink border-danger/20',
  }[tone]
  const ic = { info: 'text-primary', warning: 'text-warning', success: 'text-success', danger: 'text-danger' }[tone]
  return (
    <div className={`flex gap-3 rounded-lg border px-4 py-3 text-sm ${t}`}>
      <Info size={18} className={`mt-0.5 shrink-0 ${ic}`} />
      <div className="min-w-0">{children}</div>
    </div>
  )
}

/* ---------- Search field ---------- */
export function SearchField({ placeholder, value, onChange }: { placeholder: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative min-w-0 flex-1">
      <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-lg border border-line-strong bg-surface pl-9 pr-3 text-sm placeholder:text-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
      />
    </div>
  )
}

/* ---------- Modal ---------- */
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  width = 'max-w-lg',
}: {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  footer?: React.ReactNode
  width?: string
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-navy/45" onClick={onClose} />
      <div className={`relative w-full ${width} max-h-full overflow-y-auto rounded-xl bg-surface shadow-2xl`} style={{ animation: 'armIn 200ms cubic-bezier(0.23,1,0.32,1)' }}>
        <style>{`@keyframes armIn{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}`}</style>
        <div className="border-b border-line px-6 py-4">
          <h2 className="text-lg font-semibold">{title}</h2>
        </div>
        <div className="px-6 py-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line bg-canvas/60 px-6 py-4">{footer}</div>}
      </div>
    </div>
  )
}

/* ---------- Empty state ---------- */
export function EmptyState({ icon, title, body, action }: { icon: React.ReactNode; title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-primary">{icon}</div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-1 max-w-md text-[15px] text-muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/* ---------- Table helpers ---------- */
export const th = 'sticky top-0 z-10 bg-canvas px-4 py-2.5 text-left text-xs font-semibold text-muted whitespace-nowrap border-b border-line'
export const td = 'px-4 py-3 border-b border-line text-sm align-middle'
