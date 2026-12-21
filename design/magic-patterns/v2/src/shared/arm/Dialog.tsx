import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

type Props = {
  open: boolean
  title: string
  description?: React.ReactNode
  tone?: 'default' | 'danger' | 'warning'
  onClose?: () => void
  children?: React.ReactNode
  footer?: React.ReactNode
  width?: string
}

const EASE = [0.23, 1, 0.32, 1] as const

/** Confirmation dialog used for every sensitive or bulk action. */
export function Dialog({ open, title, description, onClose, children, footer, width = 'max-w-lg' }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
          <motion.div
            className="absolute inset-0 bg-ink/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
            onClick={onClose}
          />
          <motion.div
            className={`relative flex max-h-[90%] w-full ${width} flex-col overflow-hidden rounded-xl bg-surface shadow-xl`}
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: EASE }}
          >
            <div className="flex items-start gap-4 border-b border-line px-6 py-5">
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold text-ink">{title}</h2>
                {description && <div className="mt-1 text-sm text-muted">{description}</div>}
              </div>
              {onClose && (
                <button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-sunken" aria-label="Close">
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
            {children && <div className="overflow-y-auto px-6 py-5">{children}</div>}
            {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line bg-sunken px-6 py-4">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
