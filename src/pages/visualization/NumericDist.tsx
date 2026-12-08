import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { ChartCard } from '../../components/charts/ChartParts'
import { HistogramChart, PALETTE } from '../../components/charts/Charts'
import { Select, Stat, Toggle } from '../../components/ui/Misc'
import { Segmented } from '../../components/ui/Tabs'
import { fmt } from '../../lib/format'

export default function NumericDist() {
  const d = useData().data!
  const names = Object.keys(d.numeric_stats)
  const [f, setF] = useState(names[0]); const [kde, setKde] = useState(true); const [view, setView] = useState('single')
  const s = d.numeric_stats[f]
  const stats = [['Mean', s.mean], ['Median', s.median], ['Std Dev', s.std], ['Minimum', s.min], ['Maximum', s.max], ['Q1', s.q1], ['Q3', s.q3]] as const
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented value={view} onChange={setView} options={[{ id: 'single', label: 'Satu fitur' }, { id: 'grid', label: 'Grid semua fitur' }]} />
        {view === 'single' && <Select label="Fitur" value={f} onChange={setF} options={names} />}
        <Toggle checked={kde} onChange={setKde} label="Kurva KDE" />
      </div>
      {view === 'single' ? (<>
        <ChartCard title={`Distribusi ${f}`} subtitle={`Histogram 20 bin${kde ? ' + KDE (Gaussian)' : ''} · n = ${s.count.toLocaleString()}`}>
          <HistogramChart bins={s.hist} kde={s.kde} showKde={kde} height={330} />
        </ChartCard>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">{stats.map(([k, v]) => <Stat key={k} label={k} value={fmt(v, 2)} />)}</div>
        <p className="px-1 text-xs text-muted">Skewness {fmt(s.skew, 3)} · Kurtosis {fmt(s.kurtosis, 3)}. Standard deviasi dihitung sebagai sampel (ddof = 1).</p>
      </>) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {names.map((n, i) => (
            <ChartCard key={n} title={n} subtitle={`mean ${fmt(d.numeric_stats[n].mean, 1)} · std ${fmt(d.numeric_stats[n].std, 1)}`}>
              <HistogramChart bins={d.numeric_stats[n].hist} kde={d.numeric_stats[n].kde} showKde={kde} height={170} color={PALETTE[i % PALETTE.length]} />
            </ChartCard>))}
        </div>)}
    </div>
  )
}
