import { useState } from 'react'
import type { Box } from '../../lib/types'
import { C } from '../../lib/format'

// Boxplot horizontal berbasis SVG: whisker (IQR 1.5), kotak Q1-Q3, garis median, titik outlier min/max
export function BoxPlot({ boxes, domain, height = 54 }: { boxes: { label: string; box: Box; color: string }[]; domain: [number, number]; height?: number }) {
  const [hover, setHover] = useState<number | null>(null)
  const W = 640, padL = 70, padR = 16
  const x = (v: number) => padL + ((v - domain[0]) / (domain[1] - domain[0] || 1)) * (W - padL - padR)
  const H = boxes.length * height + 34
  const ticks = Array.from({ length: 6 }, (_, i) => domain[0] + ((domain[1] - domain[0]) * i) / 5)
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Boxplot">
        {ticks.map((t, i) => (
          <g key={i}><line x1={x(t)} x2={x(t)} y1={6} y2={H - 26} stroke="rgb(var(--line))" strokeDasharray="3 3" />
            <text x={x(t)} y={H - 8} textAnchor="middle" fontSize="11" fill="rgb(var(--muted))">{Math.abs(t) >= 100 ? Math.round(t) : t.toFixed(2).replace(/\.?0+$/, '')}</text></g>
        ))}
        {boxes.map((b, i) => {
          const cy = 18 + i * height + height / 2 - 6, bh = 24, bx = b.box
          return (
            <g key={b.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} style={{ cursor: 'pointer' }} opacity={hover === null || hover === i ? 1 : 0.5}>
              <text x={padL - 10} y={cy + 4} textAnchor="end" fontSize="12" fontWeight="700" fill="rgb(var(--ink))">{b.label}</text>
              <line x1={x(bx.whisker_low)} x2={x(bx.whisker_high)} y1={cy} y2={cy} stroke={b.color} strokeWidth="2" />
              <line x1={x(bx.whisker_low)} x2={x(bx.whisker_low)} y1={cy - 7} y2={cy + 7} stroke={b.color} strokeWidth="2" />
              <line x1={x(bx.whisker_high)} x2={x(bx.whisker_high)} y1={cy - 7} y2={cy + 7} stroke={b.color} strokeWidth="2" />
              <rect x={x(bx.q1)} y={cy - bh / 2} width={Math.max(2, x(bx.q3) - x(bx.q1))} height={bh} rx="8" fill={b.color} fillOpacity="0.22" stroke={b.color} strokeWidth="2" />
              <line x1={x(bx.median)} x2={x(bx.median)} y1={cy - bh / 2} y2={cy + bh / 2} stroke={b.color} strokeWidth="3.5" strokeLinecap="round" />
              {bx.min < bx.whisker_low && <circle cx={x(bx.min)} cy={cy} r="3.5" fill="none" stroke={C.rose} strokeWidth="2" />}
              {bx.max > bx.whisker_high && <circle cx={x(bx.max)} cy={cy} r="3.5" fill="none" stroke={C.rose} strokeWidth="2" />}
            </g>
          )
        })}
      </svg>
      <div className="min-h-[24px] text-xs text-muted">
        {hover !== null ? (() => { const b = boxes[hover].box; return <span><b className="text-ink">{boxes[hover].label}</b> — min {b.min} · Q1 {b.q1} · median {b.median} · Q3 {b.q3} · max {b.max} · whisker [{b.whisker_low}, {b.whisker_high}]</span> })()
          : 'Kotak = Q1–Q3, garis tebal = median, whisker = 1.5×IQR, lingkaran merah = outlier.'}
      </div>
    </div>
  )
}
