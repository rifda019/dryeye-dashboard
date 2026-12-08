import { motion } from 'framer-motion'
import type { NodeInfo, Stump } from '../../lib/types'
import { C } from '../../lib/format'

const W = 760, H = 400
function Node({ x, y, w = 250, h = 116, kind, title, n, info, color }: { x: number; y: number; w?: number; h?: number; kind: 'root' | 'leaf'; title: string; n: NodeInfo; info?: string; color: string }) {
  const pos = n.predicted === 1
  return (
    <motion.g initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: kind === 'root' ? 0 : 0.35 }}>
      <rect x={x - w / 2} y={y} width={w} height={h} rx={20} fill="rgb(var(--surface))" stroke={color} strokeWidth={2.5} style={{ filter: 'drop-shadow(0 10px 18px rgba(99,102,241,.16))' }} />
      <rect x={x - w / 2} y={y} width={w} height={30} rx={20} fill={color} fillOpacity={0.14} />
      <rect x={x - w / 2} y={y + 20} width={w} height={10} fill={color} fillOpacity={0.14} />
      <text x={x} y={y + 20} textAnchor="middle" fontSize="12" fontWeight="800" fill={color} style={{ letterSpacing: '0.08em' }}>{kind === 'root' ? 'ROOT NODE' : 'LEAF NODE'}</text>
      <text x={x} y={y + 50} textAnchor="middle" fontSize="14" fontWeight="800" fill="rgb(var(--ink))">{title}</text>
      <text x={x} y={y + 71} textAnchor="middle" fontSize="12" fill="rgb(var(--muted))">samples = {n.samples.toLocaleString()} · gini = {n.gini.toFixed(4)}</text>
      <text x={x} y={y + 89} textAnchor="middle" fontSize="12" fill="rgb(var(--muted))">value = [{n.value[0].toFixed(3)}, {n.value[1].toFixed(3)}]</text>
      {kind === 'leaf' && (<g><rect x={x - 82} y={y + h + 8} width={164} height={30} rx={15} fill={pos ? C.rose : C.mint} fillOpacity={0.2} />
        <text x={x} y={y + h + 28} textAnchor="middle" fontSize="13" fontWeight="800" fill={pos ? '#DB2777' : '#059669'}>Class {pos ? '+1 · Dry Eye' : '−1 · No Dry Eye'}</text></g>)}
      {kind === 'root' && info && <text x={x} y={y + 107} textAnchor="middle" fontSize="11" fill="rgb(var(--muted))">{info}</text>}
    </motion.g>
  )
}

export function DecisionTree({ s }: { s: Stump }) {
  const binary = s.is_binary
  const thr = binary ? '0.5 (0 = N/F, 1 = Y/M)' : `${s.threshold_original.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
  const leftLabel = binary ? `${s.feature} ≤ 0.5 (= 0)` : `${s.feature} ≤ ${s.threshold_original.toFixed(2)}`
  const rightLabel = binary ? `${s.feature} > 0.5 (= 1)` : `${s.feature} > ${s.threshold_original.toFixed(2)}`
  const rootX = W / 2, lx = 190, rx = W - 190
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Decision stump ronde ${s.round}: split ${s.feature}`}>
      <defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="rgb(var(--muted))" /></marker></defs>
      <Node x={rootX} y={6} kind="root" color={C.primary} n={s.root} title={`${s.feature} ≤ ${binary ? '0.5' : s.threshold_original.toFixed(2)} ?`} info={`threshold (skala model) = ${s.threshold_scaled}`} />
      {[{ x: lx, label: 'True · ≤', sub: leftLabel, n: s.left }, { x: rx, label: 'False · >', sub: rightLabel, n: s.right }].map((b, i) => (
        <g key={i}>
          <motion.path initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 0.5 }} d={`M${rootX + (i ? 40 : -40)} 122 C ${rootX + (i ? 40 : -40)} 190, ${b.x} 170, ${b.x} 232`} fill="none" stroke="rgb(var(--muted))" strokeWidth={2.2} strokeDasharray="0" markerEnd="url(#arrow)" />
          <g><rect x={(rootX + b.x) / 2 - (i ? -20 : 20) - 54} y={150} width={108} height={24} rx={12} fill="rgb(var(--surface))" stroke="rgb(var(--line))" /><text x={(rootX + b.x) / 2 - (i ? -20 : 20)} y={166} textAnchor="middle" fontSize="11" fontWeight="800" fill="rgb(var(--ink))">{b.label}</text></g>
          <Node x={b.x} y={236} kind="leaf" color={b.n.predicted === 1 ? C.rose : C.mint} n={b.n} title={b.sub} />
        </g>))}
      <text x={W / 2} y={H - 4} textAnchor="middle" fontSize="11" fill="rgb(var(--muted))">Threshold: {thr}</text>
    </svg>
  )
}
