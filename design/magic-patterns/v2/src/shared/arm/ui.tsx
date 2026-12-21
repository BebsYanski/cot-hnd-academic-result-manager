import React from 'react'
import { ChevronDown, Info } from 'lucide-react'
import { twMerge } from 'tailwind-merge'
import type { EntryStatus } from './data'

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success'
  size?: 'sm' | 'md' | 'lg'
  icon?: React.ReactNode
}

export function Button({ variant = 'secondary', size = 'md', icon, className, children, ...rest }: ButtonProps) {
  const variants = {
    primary: 'bg-primary text-white hover:bg-primary-hover border border-primary',
    secondary: 'bg-surface text-ink border border-line-strong hover:bg-sunken',
    ghost: 'text-ink-soft hover:bg-sunken border border-transparent',
    danger: 'bg-danger text-white border border-danger hover:opacity-90',
    success: 'bg-success text-white border border-success hover:opacity-90',
  }
  const sizes = {
    sm: 'h-8 px-3 text-[13px] gap-1.5',
    md: 'h-10 px-4 text-sm gap-2',
    lg: 'h-12 px-5 text-[15px] gap-2',
  }
  return (
    <button
      className={twMerge(
        'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50',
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

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

const TONES: Record<Tone, string> = {
  neutral: 'bg-sunken text-ink-soft border-line',
  info: 'bg-primary-soft text-primary border-primary-line',
  success: 'bg-success-soft text-success border-success-line',
  warning: 'bg-warning-soft text-warning border-warning-line',
  danger: 'bg-danger-soft text-danger border-danger-line',
}

const DOTS: Record<Tone, string> = {
  neutral: 'bg-muted',
  info: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
}

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={twMerge(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium',
        TONES[tone],
        className,
      )}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOTS[tone]}`} aria-hidden />
      {children}
    </span>
  )
}

export function statusTone(s: EntryStatus): Tone {
  switch (s) {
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

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description?: string
  actions?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-[15px] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function SelectField({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string
  value: string
  options: string[]
  onChange?: (v: string) => void
  className?: string
}) {
  const id = React.useId()
  return (
    <div className={twMerge('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-[13px] font-medium text-ink-soft">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          className="h-10 w-full appearance-none rounded-lg border border-line-strong bg-surface pl-3 pr-9 text-sm text-ink"
        >
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      </div>
    </div>
  )
}

export function Hint({ children, tone = 'info' }: { children: React.ReactNode; tone?: Tone }) {
  return (
    <div className={twMerge('flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm', TONES[tone])}>
      <Info className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 text-ink-soft">{children}</div>
    </div>
  )
}

export function Progress({ value, tone = 'info' }: { value: number; tone?: Tone }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full ${DOTS[tone]}`} style={{ width: `${Math.min(100, value * 100)}%` }} />
    </div>
  )
}

export function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={twMerge('rounded-xl border border-line bg-surface', className)}>{children}</section>
}
