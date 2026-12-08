import { useMemo, useState } from 'react'
import { Database, PieChart, Scale, Sparkles, ArrowRight, ArrowUp } from 'lucide-react'
import { useData } from '../context/DataContext'
import { PageHeader } from '../components/ui/PageHeader'
import { FlowStrip } from '../components/viz/Pipeline'
import { ChartCard } from '../components/charts/ChartParts'
import { BarsChart, DonutChart } from '../components/charts/Charts'
import { Badge } from '../components/ui/Badge'
import { Callout, Stat } from '../components/ui/Misc'
import { Card, SectionTitle } from '../components/ui/Card'
import { PreviewTable } from '../components/viz/PreviewTable'
import { DataGrid, GridCol } from '../components/tables/DataGrid'
import { Segmented } from '../components/ui/Tabs'
import { C } from '../lib/format'

export default function SmotePage() {
  const d = useData().data!; const s = d.smote
  const [v, setV] = useState('donut')
  const dist = (c: any) => [{ name: 'Y · +1', value: c['+1'], color: C.pos }, { name: 'N · −1', value: c['-1'], color: C.neg }]
  const rows = [{ cls: 'Y · Dry Eye (+1)', before: s.before['+1'], after: s.after['+1'] }, { cls: 'N · No Dry Eye (−1)', before: s.before['-1'], after: s.after['-1'] }, { cls: 'Total', before: s.samples_before, after: s.samples_after }]
    .map((r) => ({ ...r, change: r.after - r.before, pb: +(100 * r.before / s.samples_before).toFixed(2), pa: +(100 * r.after / s.samples_after).toFixed(2) }))
  const cols: GridCol[] = [{ id: 'c', header: 'Class', accessor: (r) => r.cls, render: (v) => <b>{v}</b> }, { id: 'b', header: 'Before SMOTE', accessor: (r) => r.before, numeric: true, render: (v) => v.toLocaleString() }, { id: 'pb', header: '% Before', accessor: (r) => r.pb, numeric: true, render: (v) => `${v}%` },
    { id: 'a', header: 'After SMOTE', accessor: (r) => r.after, numeric: true, render: (v) => v.toLocaleString() }, { id: 'pa', header: '% After', accessor: (r) => r.pa, numeric: true, render: (v) => `${v}%` },
    { id: 'ch', header: 'Change', accessor: (r) => r.change, numeric: true, render: (v) => (v > 0 ? <span className="font-bold text-mint">+{v.toLocaleString()}</span> : v.toLocaleString()) }]
  const foldCols: GridCol[] = useMemo(() => [{ id: 'f', header: 'Fold', accessor: (r) => `Fold ${r.fold}` }, { id: 'tc', header: 'Training (asli)', accessor: (r) => r.train_count, numeric: true, render: (v) => v.toLocaleString() },
    { id: 'p', header: 'Y (+1)', accessor: (r) => r.train_pos, numeric: true, render: (v) => v.toLocaleString() }, { id: 'n', header: 'N (−1)', accessor: (r) => r.train_neg, numeric: true, render: (v) => v.toLocaleString() },
    { id: 'af', header: 'Training setelah SMOTE', accessor: (r) => r.train_after_smote, numeric: true, render: (v) => <b>{v.toLocaleString()}</b> }, { id: 'tt', header: 'Testing (tidak di-SMOTE)', accessor: (r) => r.test_count, numeric: true, render: (v) => v.toLocaleString() }], [])
  return (
    <div>
      <PageHeader title="Balancing Data (SMOTE)" subtitle="Teknik Oversampling Minoritas Sintetis untuk menyeimbangkan kelas target" badge={<Badge tone="mint" dot>SMOTE (Metode Penyeimbangan Kelas)</Badge>} />
      <FlowStrip steps={[{ label: 'Dataset Asli', sub: `${s.samples_before.toLocaleString()} data`, icon: <Database size={20} />, color: C.sky }, { label: 'Distribusi Kelas', sub: `Y: ${s.before['+1'].toLocaleString()} , N: ${s.before['-1'].toLocaleString()}`, icon: <PieChart size={20} />, color: C.amber },
        { label: 'SMOTE', sub: `k = ${s.params.k_neighbors}`, icon: <Sparkles size={20} />, color: C.violet }, { label: 'Dataset Seimbang', sub: `${s.samples_after.toLocaleString()} data`, icon: <Scale size={20} />, color: C.mint }]} />

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <Stat label="Data sebelum" value={s.samples_before.toLocaleString()} /><Stat label="Data sesudah" value={s.samples_after.toLocaleString()} color={C.mint} />
        <Stat label="Data sintetis ditambahkan" value={`+${s.synthetic.toLocaleString()}`} color={C.violet} sub={`kelas ${s.synthetic_class}`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Sebelum SMOTE" subtitle={`Rasio Y:N = ${s.imbalance_ratio_before}`} actions={<Segmented value={v} onChange={setV} options={[{ id: 'donut', label: 'Donut' }, { id: 'bar', label: 'Bar' }]} />}>
          {v === 'donut' ? <DonutChart data={dist(s.before)} centerValue={s.samples_before.toLocaleString()} centerLabel="Data" height={270} /> : <BarsChart data={dist(s.before).map((x) => ({ name: x.name, jumlah: x.value }))} xKey="name" series={[{ key: 'jumlah', name: 'Data', color: C.pos }]} colorByPoint={[C.pos, C.neg]} labels height={270} yDomain={[0, s.after['+1']]} />}
        </ChartCard>
        <ChartCard title="Sesudah SMOTE" subtitle={`Rasio Y:N = ${s.imbalance_ratio_after}`}>
          {v === 'donut' ? <DonutChart data={dist(s.after)} centerValue={s.samples_after.toLocaleString()} centerLabel="Data" height={270} /> : <BarsChart data={dist(s.after).map((x) => ({ name: x.name, jumlah: x.value }))} xKey="name" series={[{ key: 'jumlah', name: 'Data', color: C.pos }]} colorByPoint={[C.pos, C.neg]} labels height={270} yDomain={[0, s.after['+1']]} />}
        </ChartCard>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {[{ k: '+1', n: 'Kelas Y (+1)', c: C.pos }, { k: '-1', n: 'Kelas N (−1)', c: C.neg }].map((x) => (
          <Card key={x.k} hover><p className="text-sm font-bold text-muted">{x.n}</p>
            <div className="mt-2 flex items-center gap-3 text-2xl font-extrabold"><span>{s.before[x.k].toLocaleString()}</span><ArrowRight className="text-muted" size={20} /><span style={{ color: x.c }}>{s.after[x.k].toLocaleString()}</span>
              {s.after[x.k] > s.before[x.k] && <Badge tone="mint"><ArrowUp size={12} />+{(s.after[x.k] - s.before[x.k]).toLocaleString()}</Badge>}</div></Card>))}
      </div>

      <Card className="mt-4"><SectionTitle title="Perbandingan Kelas" /><DataGrid data={rows} columns={cols} filename="smote_comparison" pageSizes={[10]} maxHeight={260} /></Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card><SectionTitle title="Parameter SMOTE" />
          <dl className="space-y-2 text-sm">{[['Sampling strategy', s.params.sampling_strategy], ['k_neighbors', s.params.k_neighbors], ['random_state', s.params.random_state], ['Library', `${s.params.library} ${d.model.imblearn_version}`]].map(([k, v]) => <div key={k as string} className="flex justify-between rounded-xl bg-soft/60 px-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="font-bold">{String(v)}</dd></div>)}</dl></Card>
        <Card><SectionTitle title="Contoh Data Sintetis" subtitle="5 fitur pertama (skala Min-Max) dari 8 data sintetis pertama" /><PreviewTable rows={s.synthetic_preview} cols={s.preview_cols} /></Card>
      </div>

      <Card className="mt-4"><SectionTitle title="SMOTE di dalam setiap fold" subtitle="Saat evaluasi, SMOTE hanya diterapkan pada data training." />
        <DataGrid data={d.cv.folds} columns={foldCols} filename="smote_per_fold" pageSizes={[5]} maxHeight={320} /></Card>
      <div className="mt-4"><Callout tone="primary" title="Catatan">{s.note}</Callout></div>
    </div>
  )
}
