import { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cls } from '../../lib/format'

export interface TabDef { id: string; label: string; icon?: ReactNode }
export function Tabs({ tabs, value, onChange, id = 'tabs' }: { tabs: TabDef[]; value: string; onChange: (v: string) => void; id?: string }) {
  return (
    <div role="tablist" className="flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-line bg-surface p-1.5 shadow-card">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={cls('relative flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition', value === t.id ? 'text-white' : 'text-muted hover:text-ink')}>
          {value === t.id && <motion.span layoutId={id} className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary to-violet shadow-glow" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
          <span className="relative flex items-center gap-2">{t.icon}{t.label}</span>
        </button>
      ))}
    </div>
  )
}

export function Segmented({ options, value, onChange }: { options: { id: string; label: ReactNode }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="inline-flex rounded-xl border border-line bg-soft p-1">
      {options.map((o) => (
        <button key={o.id} onClick={() => onChange(o.id)} className={cls('rounded-lg px-3 py-1.5 text-xs font-bold transition', value === o.id ? 'bg-surface text-primary shadow-card' : 'text-muted hover:text-ink')}>{o.label}</button>
      ))}
    </div>
  )
}
