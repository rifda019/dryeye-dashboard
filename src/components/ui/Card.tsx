import { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cls } from '../../lib/format'

export function Card({ children, className, pad = true, hover = false }: { children: ReactNode; className?: string; pad?: boolean; hover?: boolean }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
      className={cls('card', pad && 'card-pad', hover && 'transition hover:-translate-y-0.5 hover:shadow-pill', className)}>
      {children}
    </motion.div>
  )
}

export function SectionTitle({ title, subtitle, action, icon }: { title: string; subtitle?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        {icon && <div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">{icon}</div>}
        <div><h3 className="text-base font-extrabold tracking-tight">{title}</h3>{subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}</div>
      </div>
      {action}
    </div>
  )
}
