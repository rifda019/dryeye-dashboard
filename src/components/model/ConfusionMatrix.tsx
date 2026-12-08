import { useState } from 'react'
import { motion } from 'framer-motion'
import { C } from '../../lib/format'

export function ConfusionMatrix({ TP, TN, FP, FN }: { TP: number; TN: number; FP: number; FN: number }) {
  const total = TP + TN + FP + FN
  const max = Math.max(TP, TN, FP, FN)
  const [hover, setHover] = useState<string | null>(null)
  const cells = [
    { k: 'TP', v: TP, row: 0, col: 0, label: 'True Positive', ok: true, desc: 'Dry Eye diprediksi Dry Eye' },
    { k: 'FN', v: FN, row: 0, col: 1, label: 'False Negative', ok: false, desc: 'Dry Eye diprediksi No Dry Eye' },
    { k: 'FP', v: FP, row: 1, col: 0, label: 'False Positive', ok: false, desc: 'No Dry Eye diprediksi Dry Eye' },
    { k: 'TN', v: TN, row: 1, col: 1, label: 'True Negative', ok: true, desc: 'No Dry Eye diprediksi No Dry Eye' },
  ]
  const bg = (v: number, ok: boolean) => { const a = 0.15 + 0.75 * (v / max); return ok ? `rgba(99,102,241,${a})` : `rgba(244,114,182,${a})` }
  return (
    <div>
      <div className="grid grid-cols-[20px_56px_minmax(0,1fr)_minmax(0,1fr)] gap-2 sm:grid-cols-[32px_96px_1fr_1fr]">
        <div />
        <div />
        <div className="text-center text-xs font-bold text-muted">PREDIKSI<br /><span className="text-ink">Positive (+1)</span></div>
        <div className="text-center text-xs font-bold text-muted">PREDIKSI<br /><span className="text-ink">Negative (−1)</span></div>
        <div className="row-span-2 flex items-center justify-center"><span className="-rotate-90 whitespace-nowrap text-xs font-bold text-muted">AKTUAL</span></div>
        {[0, 1].map((r) => (
          <div key={r} className="contents">
            <div className="flex items-center justify-end pr-1 text-right text-xs font-bold leading-tight text-ink">{r === 0 ? <>Positive<br />(+1)</> : <>Negative<br />(−1)</>}</div>
            {cells.filter((c) => c.row === r).sort((a, b) => a.col - b.col).map((c, i) => (
              <motion.div key={c.k} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: (r * 2 + i) * 0.08 }}
                onMouseEnter={() => setHover(c.k)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(c.k)} onBlur={() => setHover(null)} tabIndex={0}
                className="relative flex aspect-[1.25] cursor-default flex-col items-center justify-center rounded-2xl p-2 text-center transition hover:scale-[1.03] hover:shadow-pill"
                style={{ background: bg(c.v, c.ok) }} title={`${c.label}: ${c.v.toLocaleString()} (${((c.v / total) * 100).toFixed(2)}%) — ${c.desc}`}>
                <span className="text-[9px] font-extrabold uppercase tracking-wider text-ink/70 sm:text-[11px]">{c.k} · {c.label}</span>
                <span className="text-xl font-extrabold text-ink sm:text-4xl">{c.v.toLocaleString()}</span>
                <span className="text-xs font-semibold text-ink/70">{((c.v / total) * 100).toFixed(1)}%</span>
              </motion.div>))}
          </div>))}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <div className="flex items-center gap-3"><span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded" style={{ background: C.primary }} />Prediksi benar</span><span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded" style={{ background: C.rose }} />Prediksi salah</span><span>(warna pekat = jumlah lebih besar)</span></div>
        <span className="min-h-[18px] font-semibold text-ink">{hover ? cells.find((c) => c.k === hover)!.desc : ''}</span>
      </div>
    </div>
  )
}
