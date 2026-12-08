import { ReactNode, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Inbox, AlertOctagon, RefreshCw } from 'lucide-react'
import { cls } from '../../lib/format'

export const Skeleton = ({ className }: { className?: string }) => <div className={cls('skeleton rounded-2xl', className)} />
export function PageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Memuat data">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>
      <div className="grid gap-4 lg:grid-cols-2"><Skeleton className="h-80" /><Skeleton className="h-80" /></div>
    </div>
  )
}
export function EmptyState({ title = 'Tidak ada data', hint, icon }: { title?: string; hint?: string; icon?: ReactNode }) {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-line bg-soft/40 px-6 py-12 text-center">
      <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">{icon ?? <Inbox size={22} />}</div>
      <p className="font-bold">{title}</p>{hint && <p className="mt-1 max-w-sm text-sm text-muted">{hint}</p>}
    </div>
  )
}
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="card mx-auto mt-10 max-w-xl p-8 text-center">
      <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-rose/15 text-rose"><AlertOctagon size={26} /></div>
      <h2 className="text-lg font-extrabold">Data analisis belum dapat dimuat</h2>
      <p className="mt-2 text-sm text-muted">{message}</p>
      <pre className="mx-auto mt-4 w-fit rounded-xl bg-soft px-4 py-2 text-left text-xs">python ml/run_pipeline.py</pre>
      {onRetry && <button className="btn btn-primary mt-5" onClick={onRetry}><RefreshCw size={16} />Coba lagi</button>}
    </div>
  )
}
export function Accordion({ title, subtitle, children, defaultOpen = false, right }: { title: ReactNode; subtitle?: string; children: ReactNode; defaultOpen?: boolean; right?: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className={cls('card overflow-hidden transition', open && 'shadow-pill')}>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 px-5 py-4 text-left">
        <div className="min-w-0 flex-1"><div className="font-bold">{title}</div>{subtitle && <div className="text-sm text-muted">{subtitle}</div>}</div>
        {right}
        <ChevronDown size={18} className={cls('shrink-0 text-muted transition', open && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {open && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
          <div className="border-t border-line p-5">{children}</div></motion.div>}
      </AnimatePresence>
    </div>
  )
}
export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-muted">
      <button role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={cls('relative h-6 w-11 rounded-full transition', checked ? 'bg-primary' : 'bg-line')}>
        <span className={cls('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
      </button>{label}
    </label>
  )
}
export function Select({ value, onChange, options, label, className }: { value: string; onChange: (v: string) => void; options: string[] | { value: string; label: string }[]; label?: string; className?: string }) {
  const opts = (options as any[]).map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
  return (
    <label className={cls('inline-flex items-center gap-2 text-sm font-semibold text-muted', className)}>
      {label}
      <span className="relative">
        <select value={value} onChange={(e) => onChange(e.target.value)} className="input cursor-pointer appearance-none py-2 pr-9 font-semibold">
          {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
      </span>
    </label>
  )
}
export function InsightCard({ icon, title, children, tone = 'primary' }: { icon: ReactNode; title: string; children: ReactNode; tone?: string }) {
  return (
    <div className="card card-pad flex gap-3.5" style={{ background: `linear-gradient(135deg, rgb(var(--${tone}) / .08), rgb(var(--surface)) 60%)` }}>
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white" style={{ background: `rgb(var(--${tone}))` }}>{icon}</div>
      <div><p className="text-sm font-extrabold">{title}</p><p className="mt-1 text-sm leading-relaxed text-muted">{children}</p></div>
    </div>
  )
}
export function Callout({ tone = 'amber', title, children }: { tone?: 'amber' | 'primary' | 'mint' | 'rose'; title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border p-4 text-sm" style={{ borderColor: `rgb(var(--${tone}) / .4)`, background: `rgb(var(--${tone}) / .08)` }}>
      <p className="font-extrabold">{title}</p><div className="mt-1 leading-relaxed text-muted">{children}</div>
    </div>
  )
}
export function Stat({ label, value, sub, color }: { label: string; value: ReactNode; sub?: string; color?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-soft/50 px-4 py-3">
      <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-0.5 text-xl font-extrabold" style={{ color }}>{value}</p>{sub && <p className="text-xs text-muted">{sub}</p>}
    </div>
  )
}
