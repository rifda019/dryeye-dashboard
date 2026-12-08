import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { ChartCard } from '../../components/charts/ChartParts'
import { Heatmap } from '../../components/charts/Heatmap'
import { Segmented } from '../../components/ui/Tabs'
import { Callout } from '../../components/ui/Misc'
import { Badge } from '../../components/ui/Badge'

export default function Correlation() {
  const c = useData().data!.correlation
  const [m, setM] = useState('pearson')
  const sorted = [...c.significance].sort((a, b) => Math.abs(m === 'pearson' ? b.pearson_r : b.spearman_rho) - Math.abs(m === 'pearson' ? a.pearson_r : a.spearman_rho))
  const top = sorted.filter((s) => s.f1 === 'Dry Eye Disease' || s.f2 === 'Dry Eye Disease').slice(0, 5)
  return (
    <div className="space-y-4">
      <ChartCard title="Heatmap Korelasi" subtitle={`${c.features.length} fitur (numerik + biner ter-encode + target Y=1/N=0)`}
        actions={<Segmented value={m} onChange={setM} options={[{ id: 'pearson', label: 'Pearson' }, { id: 'spearman', label: 'Spearman' }]} />}>
        <Heatmap labels={c.features} matrix={m === 'pearson' ? c.pearson : c.spearman} />
      </ChartCard>
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title={`Korelasi terkuat dengan target (${m})`} subtitle="5 fitur dengan |korelasi| tertinggi terhadap Dry Eye Disease">
          <div className="space-y-2">{top.map((s) => { const o = s.f1 === 'Dry Eye Disease' ? s.f2 : s.f1; const v = m === 'pearson' ? s.pearson_r : s.spearman_rho
            return <div key={o} className="flex items-center gap-3 text-sm"><span className="w-44 truncate font-semibold">{o}</span>
              <div className="relative h-3 flex-1 rounded-full bg-soft"><div className="absolute inset-y-0 left-1/2 w-px bg-line" /><div className="absolute inset-y-0 rounded-full" style={{ background: v >= 0 ? '#6366F1' : '#F472B6', left: v >= 0 ? '50%' : `${50 + v * 500}%`, width: `${Math.abs(v) * 500}%` }} /></div>
              <b className="w-16 text-right tabular-nums">{v.toFixed(4)}</b></div> })}</div>
        </ChartCard>
        <Callout tone="primary" title="Cara membaca">Nilai mendekati +1 (ungu) = hubungan positif kuat, mendekati −1 (pink) = hubungan negatif kuat, mendekati 0 = hampir tidak ada hubungan linear/monotonik. Pada dataset ini sebagian besar korelasi sangat kecil (|r| &lt; 0.05). <div className="mt-2 flex gap-2"><Badge tone="primary">Pearson: linear</Badge><Badge tone="violet">Spearman: rank</Badge></div></Callout>
      </div>
    </div>
  )
}
