import { useMemo, useState } from 'react'
import { useData } from '../../context/DataContext'
import { ChartCard } from '../../components/charts/ChartParts'
import { BarsChart, HistogramChart } from '../../components/charts/Charts'
import { Select, Stat } from '../../components/ui/Misc'
import { Segmented } from '../../components/ui/Tabs'
import { C, pctRaw } from '../../lib/format'
import { Card, SectionTitle } from '../../components/ui/Card'

export default function TargetAnalysis() {
  const d = useData().data!
  const numeric = Object.keys(d.numeric_stats).filter((k) => k !== 'Sleep quality' && k !== 'Stress level')
  const ordinal = Object.keys(d.ordinal_stats)
  const cats = Object.keys(d.categorical_stats).filter((k) => k !== 'Target')
  const opts = [...cats, ...ordinal, ...numeric]
  const [f, setF] = useState(cats[0]); const [mode, setMode] = useState('grouped'); const [pctView, setPctView] = useState('count')
  const isNum = numeric.includes(f)
  const rows = useMemo(() => {
    if (isNum) return []
    const src = ordinal.includes(f) ? d.ordinal_stats[f].map((x) => ({ value: x.value, y: x.y, n: x.n, count: x.count, y_row_pct: x.y_row_pct })) : d.categorical_stats[f].values
    return src.map((v: any) => ({ value: v.value, Y: v.y, N: v.n, total: v.count, 'Y%': +(100 * v.y / v.count).toFixed(2), 'N%': +(100 * v.n / v.count).toFixed(2) }))
  }, [f, d, isNum])
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select label="Fitur" value={f} onChange={setF} options={opts} />
        {!isNum && <Segmented value={mode} onChange={setMode} options={[{ id: 'grouped', label: 'Grouped' }, { id: 'stacked', label: 'Stacked' }]} />}
        {!isNum && <Segmented value={pctView} onChange={setPctView} options={[{ id: 'count', label: 'Jumlah' }, { id: 'pct', label: 'Persentase' }]} />}
      </div>
      {isNum ? (
        <ChartCard title={`${f} berdasarkan target`} subtitle="Histogram bertumpuk: Y (Dry Eye) dan N (No Dry Eye)"><HistogramChart bins={d.numeric_stats[f].hist} splitTarget height={330} /></ChartCard>
      ) : (<>
        <ChartCard title={`${f} × Dry Eye Disease`} subtitle={`${mode === 'grouped' ? 'Grouped' : 'Stacked'} bar · ${pctView === 'count' ? 'jumlah sampel' : 'persentase baris'}`}>
          <BarsChart data={rows} xKey="value" height={300} stacked={mode === 'stacked'} labels={mode === 'grouped'}
            series={pctView === 'count' ? [{ key: 'Y', name: 'Y (Dry Eye)', color: C.pos }, { key: 'N', name: 'N (No Dry Eye)', color: C.neg }] : [{ key: 'Y%', name: 'Y %', color: C.pos }, { key: 'N%', name: 'N %', color: C.neg }]}
            yFmt={pctView === 'pct' ? (v) => `${v}%` : undefined} />
        </ChartCard>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card><SectionTitle title="Crosstab (jumlah)" />
            <table className="w-full text-sm"><thead><tr><th className="th">{f}</th><th className="th text-right">Y</th><th className="th text-right">N</th><th className="th text-right">Total</th></tr></thead>
              <tbody>{rows.map((r) => <tr key={r.value} className="border-t border-line"><td className="td font-bold">{r.value}</td><td className="td text-right tabular-nums">{r.Y.toLocaleString()}</td><td className="td text-right tabular-nums">{r.N.toLocaleString()}</td><td className="td text-right font-bold tabular-nums">{r.total.toLocaleString()}</td></tr>)}</tbody></table></Card>
          <Card><SectionTitle title="Crosstab (persentase per baris)" />
            <table className="w-full text-sm"><thead><tr><th className="th">{f}</th><th className="th text-right">Y %</th><th className="th text-right">N %</th></tr></thead>
              <tbody>{rows.map((r) => <tr key={r.value} className="border-t border-line"><td className="td font-bold">{r.value}</td><td className="td text-right tabular-nums">{pctRaw(r['Y%'])}</td><td className="td text-right tabular-nums">{pctRaw(r['N%'])}</td></tr>)}</tbody></table></Card>
        </div>
      </>)}
    </div>
  )
}
