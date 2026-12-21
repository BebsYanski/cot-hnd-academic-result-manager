import React, { useEffect, useId, useRef } from 'react'
import { ChevronDown, Info, X } from 'lucide-react'
import { twMerge } from 'tailwind-merge'
import type { EntryStatus } from './types'

/* ---------------------------------- Button --------------------------------- */

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'success-outline'
  size?: 'sm' | 'md' | 'lg'
  icon?: React.ReactNode
}

export function Button({ variant = 'secondary', size = 'md', icon, className, children, type = 'button', ...rest }: ButtonProps) {
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-primary text-white border border-primary hover:bg-primary-hover',
    secondary: 'bg-surface text-ink border border-line-strong hover:bg-sunken',
    ghost: 'bg-transparent text-ink-soft border border-transparent hover:bg-line/60',
    danger: 'bg-danger text-white border border-danger hover:bg-danger-dark',
    success: 'bg-success text-white border border-success hover:bg-success-dark',
    'success-outline': 'bg-surface text-success-dark border border-success-line hover:bg-success-soft',
  }
  const sizes = {
    sm: 'h-8 px-3 text-[13px] gap-1.5',
    md: 'h-10 px-4 text-sm gap-2',
    lg: 'h-11 px-5 text-[15px] gap-2',
  }
  return (
    <button
      type={type}
      className={twMerge(
        'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-surface',
        variants[variant],
        sizes[size],
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}

/* ---------------------------------- Badge ---------------------------------- */

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

const BADGE_TONES: Record<Tone, string> = {
  neutral: 'bg-sunken text-ink-soft border-line-strong',
  info: 'bg-primary-soft text-primary-dark border-primary-line',
  success: 'bg-success-soft text-success-dark border-success-line',
  warning: 'bg-warning-soft text-warning-dark border-warning-line',
  danger: 'bg-danger-soft text-danger-dark border-danger-line',
}

const DOT_TONES: Record<Tone, string> = {
  neutral: 'bg-muted',
  info: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
}

export function Badge({ tone = 'neutral', children, className, dot = true, title }: { tone?: Tone; children: React.ReactNode; className?: string; dot?: boolean; title?: string }) {
  return (
    <span
      title={title}
      className={twMerge(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium',
        BADGE_TONES[tone],
        className,
      )}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT_TONES[tone]}`} aria-hidden />}
      {children}
    </span>
  )
}

export function statusTone(status: EntryStatus): Tone {
  switch (status) {
    case 'Approved':
    case 'Completed':
      return 'success'
    case 'Needs Attention':
      return 'danger'
    case 'In Progress':
      return 'warning'
    case 'Submitted for Review':
      return 'info'
    default:
      return 'neutral'
  }
}

export function StatusBadge({ status }: { status: EntryStatus }) {
  return <Badge tone={statusTone(status)}>{status}</Badge>
}

export function toneForValue(value: string): Tone {
  if (value === 'Published' || value === 'Approved') return 'success'
  if (value === 'Review') return 'info'
  if (value === 'Validation') return 'warning'
  return 'neutral'
}

/* -------------------------------- PageHeader ------------------------------- */

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-[28px] font-semibold leading-9 tracking-tight text-ink md:text-[32px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-3xl text-[15px] leading-6 text-ink-soft">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

/* ---------------------------------- Panel ---------------------------------- */

export function Panel({
  children,
  className,
  title,
  description,
  actions,
  padded = true,
}: {
  children: React.ReactNode
  className?: string
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  padded?: boolean
}) {
  return (
    <section className={twMerge('rounded-xl border border-line bg-surface shadow-[0_1px_2px_rgba(13,28,46,0.04)]', className)}>
      {(title || actions) && (
        <div className={twMerge('flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4', !padded && 'pb-4')}>
          <div className="min-w-0">
            {title && <h2 className="font-display text-lg font-semibold leading-6 text-ink">{title}</h2>}
            {description && <p className="mt-0.5 text-[13px] text-muted">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={padded ? 'p-5' : ''}>{children}</div>
    </section>
  )
}

/* ---------------------------------- Fields --------------------------------- */

export function SelectField({
  label,
  value,
  options,
  onChange,
  className,
  hint,
  disabled,
}: {
  label: string
  value: string
  options: { value: string; label: string }[] | string[]
  onChange?: (v: string) => void
  className?: string
  hint?: string
  disabled?: boolean
}) {
  const id = useId()
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
  return (
    <div className={twMerge('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-[13px] font-medium text-ink-soft">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.value)}
          className="h-10 w-full appearance-none rounded-lg border border-line-strong bg-surface pl-3 pr-9 text-sm text-ink disabled:bg-sunken disabled:text-muted"
        >
          {opts.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      </div>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  )
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  className,
  hint,
  id: providedId,
}: {
  label: string
  value: string
  onChange?: (v: string) => void
  placeholder?: string
  type?: string
  className?: string
  hint?: string
  id?: string
}) {
  const autoId = useId()
  const id = providedId ?? autoId
  return (
    <div className={twMerge('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-[13px] font-medium text-ink-soft">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange?.(e.target.value)}
        className="h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink placeholder:text-muted"
      />
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  )
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  className?: string
}) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={placeholder ?? 'Search'}
      className={twMerge('h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink placeholder:text-muted', className)}
    />
  )
}

/* ----------------------------------- Hint ---------------------------------- */

const HINT_TONES: Record<Tone, string> = {
  neutral: 'bg-sunken text-ink-soft border-line-strong',
  info: 'bg-primary-soft/50 text-primary-dark border-primary-line',
  success: 'bg-success-soft/70 text-success-dark border-success-line',
  warning: 'bg-warning-soft/80 text-warning-dark border-warning-line',
  danger: 'bg-danger-soft/60 text-danger-dark border-danger-line',
}

export function Hint({ children, tone = 'info', className }: { children: React.ReactNode; tone?: Tone; className?: string }) {
  return (
    <div className={twMerge('flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm leading-5', HINT_TONES[tone], className)}>
      <Info className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}

/* --------------------------------- Progress -------------------------------- */

export function Progress({ value, tone = 'info', className }: { value: number; tone?: Tone; className?: string }) {
  const pct = Math.max(0, Math.min(100, Math.round(value * 100)))
  return (
    <div className={twMerge('h-2 w-full overflow-hidden rounded-full bg-line', className)} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full transition-[width] duration-200 ${DOT_TONES[tone]}`} style={{ width: `${pct}%` }} />
    </div>
  )
}

/* ---------------------------------- Dialog --------------------------------- */

export function Dialog({
  open,
  title,
  description,
  onClose,
  children,
  footer,
  width = 'max-w-lg',
  tone = 'default',
}: {
  open: boolean
  title: string
  description?: React.ReactNode
  onClose?: () => void
  children?: React.ReactNode
  footer?: React.ReactNode
  width?: string
  tone?: 'default' | 'danger' | 'warning'
}) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  const accent = tone === 'danger' ? 'bg-danger' : tone === 'warning' ? 'bg-warning' : 'bg-primary'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-navy/45" onClick={onClose} aria-hidden />
      <div ref={panelRef} className={`relative flex max-h-[90vh] w-full ${width} flex-col overflow-hidden rounded-xl bg-surface shadow-2xl`}>
        <div className="flex items-start gap-4 border-b border-line px-6 py-5">
          <div className={`mt-1 h-8 w-1 shrink-0 rounded-full ${accent}`} aria-hidden />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl font-semibold leading-7 text-ink">{title}</h2>
            {description && <div className="mt-1 text-sm leading-5 text-ink-soft">{description}</div>}
          </div>
          {onClose && (
            <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-sunken hover:text-ink" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
        {children && <div className="overflow-y-auto px-6 py-5">{children}</div>}
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line bg-sunken px-6 py-4">{footer}</div>}
      </div>
    </div>
  )
}

/* -------------------------------- EmptyState ------------------------------- */

export function EmptyState({ icon, title, children }: { icon?: React.ReactNode; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line-strong bg-sunken px-6 py-10 text-center">
      {icon && <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary">{icon}</div>}
      <p className="font-display text-lg font-semibold text-ink">{title}</p>
      {children && <div className="mt-1 max-w-md text-sm text-ink-soft">{children}</div>}
    </div>
  )
}

/* ---------------------------------- Table ---------------------------------- */

export function TableWrap({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={twMerge('overflow-x-auto rounded-xl border border-line bg-surface', className)}>{children}</div>
}

export function Th({ children, className, align = 'left' }: { children?: React.ReactNode; className?: string; align?: 'left' | 'right' | 'center' }) {
  return (
    <th
      scope="col"
      className={twMerge(
        'whitespace-nowrap border-b border-line bg-sunken px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted first:pl-4 last:pr-4',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
        align === 'left' && 'text-left',
        className,
      )}
    >
      {children}
    </th>
  )
}

export function Td({ children, className, align = 'left' }: { children?: React.ReactNode; className?: string; align?: 'left' | 'right' | 'center' }) {
  return (
    <td
      className={twMerge(
        'border-b border-line px-3 py-2.5 text-sm text-ink first:pl-4 last:pr-4',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
        className,
      )}
    >
      {children}
    </td>
  )
}
