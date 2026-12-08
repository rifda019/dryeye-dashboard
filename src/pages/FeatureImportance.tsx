import { useMemo, useState } from 'react'
import { Crown } from 'lucide-react'
import { useData } from '../context/DataContext'
import { PageHeader } from '../components/ui/PageHeader'
import { ChartCard } from '../components/charts/ChartParts'
import { BarsChart } from '../components/charts/Charts'
import { Card, SectionTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Callout, Stat } from '../components/ui/Misc'
import { Segmented } from '../components/ui/Tabs'
import { DataGrid, GridCol } from '../components/tables/DataGrid'
import { C } from '../lib/format'

export default function FeatureImportance() {
  const d = useData().data!; const fi = d.feature_importance
  const [type, setType] = useState('all'); const [n, setN] = useState('10')
  const all = fi.ranking
  const filtered = type === 'all' ? all : all.filter((x) => x.type.toLowerCase() === type)
  const top = filtered.slice(0, +n)
  const max = all[0].importance
  const shade = (i: number) => (i === 0 ? C.primary : i < 3 ? C.violet : i < 6 ? C.sky : '#B6C2E0')
  const cols: GridCol[] = useMemo(() => [{ id: 'rk', header: 'Rank', accessor: (r) => r.rank, numeric: true, render: (v) => <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-extrabold ${v <= 3 ? 'bg-primary text-white' : 'bg-soft'}`}>{v}</span> },
    { id: 'f', header: 'Feature', accessor: (r) => r.feature, render: (v) => <b>{v}</b> }, { id: 'ty', header: 'Type', accessor: (r) => r.type, render: (v) => <Badge tone={v === 'Numerical' ? 'sky' : 'violet'}>{v}</Badge> },
    { id: 'sc', header: 'Importance Score', accessor: (r) => r.importance, numeric: true, render: (v) => <div className="flex items-center justify-end gap-3"><div className="hidden h-2 w-28 rounded-full bg-soft sm:block"><div className="h-full rounded-full bg-primary" style={{ width: `${(v / max) * 100}%` }} /></div><span>{v.toFixed(4)}</span></div> },
    { id: 'cv', header: 'Mean CV-fold importance', accessor: (r) => r.cv_mean_importance, numeric: true, render: (v) => v.toFixed(4) }, { id: 'sc2', header: 'Stump count', accessor: (r) => r.stump_count, numeric: true }], [max])
  return (
    <div>
      <PageHeader title="Fitur Berpengaruh" subtitle="Kontribusi tiap fitur pada model AdaBoost." />
      <Card className="mb-4 overflow-hidden" pad={false}>
        <div className="relative flex flex-wrap items-center gap-5 bg-gradient-to-br from-primary/15 via-violet/10 to-transparent p-6">
          <div className="grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-primary to-violet text-white shadow-glow"><Crown size={30} /></div>
          <div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-wider text-muted">Fitur paling berpengaruh</p><p className="text-3xl font-extrabold tracking-tight">{all[0].feature}</p>
            <p className="text-sm text-muted">Importance {all[0].importance.toFixed(4)} · dipilih pada {all[0].stump_count} dari {d.model.n_estimators} stump</p></div>
          <div className="flex gap-2">{all.slice(1, 3).map((x) => <Stat key={x.feature} label={`#${x.rank}`} value={<span className="text-base">{x.feature}</span>} sub={x.importance.toFixed(4)} />)}</div>
        </div>
      </Card>
      <ChartCard title={`Top ${n} Fitur`} subtitle="Horizontal bar chart dan skor pengaruh"
        actions={<div className="flex flex-wrap gap-2"><Segmented value={type} onChange={setType} options={[{ id: 'all', label: 'Semua' }, { id: 'numerical', label: 'Numerik' }, { id: 'categorical', label: 'Kategorikal' }]} />
          <Segmented value={n} onChange={setN} options={[{ id: '10', label: 'Top 10' }, { id: '26', label: 'Semua' }]} /></div>}>
        <BarsChart data={top} xKey="feature" horizontal height={Math.max(300, top.length * 34)} series={[{ key: 'importance', name: 'Importance', color: C.primary }]} colorByPoint={top.map((_, i) => shade(i))} yFmt={(v) => v.toFixed(3)} labels />
      </ChartCard>
      <Card className="mt-4"><SectionTitle title="Peringkat Fitur" subtitle="Peringkat · Fitur · Skor Pengaruh." />
        <DataGrid data={filtered} columns={cols} filename="feature_importance" defaultPageSize={13} pageSizes={[13, 26]} maxHeight={560} columnFilters /></Card>
    </div>
  )
}
