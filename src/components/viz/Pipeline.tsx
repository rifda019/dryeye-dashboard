import { ArrowRight } from 'lucide-react'
import { Fragment, ReactNode } from 'react'
import { motion } from 'framer-motion'

// Alur horizontal bergaya workflow (dipakai di SMOTE & Training)
export function FlowStrip({ steps, active }: { steps: { label: string; sub?: string; icon: ReactNode; color: string }[]; active?: number }) {
  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex min-w-max items-stretch gap-2">
        {steps.map((s, i) => (
          <Fragment key={s.label}>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} whileHover={{ y: -3 }}
              className="flex w-40 flex-col items-center rounded-2xl border border-line bg-surface p-4 text-center shadow-card" style={active === i ? { outline: `2px solid ${s.color}` } : undefined}>
              <span className="mb-2 grid h-11 w-11 place-items-center rounded-2xl text-white" style={{ background: s.color }}>{s.icon}</span>
              <p className="text-sm font-extrabold leading-tight">{s.label}</p>{s.sub && <p className="mt-1 text-xs text-muted">{s.sub}</p>}
            </motion.div>
            {i < steps.length - 1 && <div className="flex items-center text-primary"><ArrowRight size={20} className="animate-pulse" /></div>}
          </Fragment>))}
      </div>
    </div>
  )
}
