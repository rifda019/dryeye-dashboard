import { ReactNode } from 'react'
import { Card } from '../ui/Card'

export const axisProps = { tick: { fill: 'rgb(var(--muted))', fontSize: 12 }, axisLine: { stroke: 'rgb(var(--line))' }, tickLine: false as const }

export function ChartTooltip({ active, payload, label, fmt, title }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-line bg-surface/95 px-3 py-2 text-xs shadow-pill backdrop-blur">
      {(title ?? label) !== undefined && <p className="mb-1 font-extrabold text-ink">{title ?? label}</p>}
      {payload.filter((p: any) => p.value !== undefined && p.value !== null).map((p: any, i: number) => (
        <p key={i} className="flex items-center gap-2 text-muted">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.fill || p.payload?.fill }} />
          {p.name}: <b className="text-ink">{fmt ? fmt(p.value, p) : typeof p.value === 'number' ? p.value.toLocaleString() : p.value}</b>
        </p>
      ))}
    </div>
  )
}

export function ChartCard({ title, subtitle, actions, children, className, footer }: { title: string; subtitle?: string; actions?: ReactNode; children: ReactNode; className?: string; footer?: ReactNode }) {
  return (
    <Card className={className}>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div><h3 className="text-base font-extrabold tracking-tight">{title}</h3>{subtitle && <p className="text-sm text-muted">{subtitle}</p>}</div>
        {actions}
      </div>
      {children}
      {footer && <div className="mt-3 border-t border-line pt-3 text-xs text-muted">{footer}</div>}
    </Card>
  )
}
