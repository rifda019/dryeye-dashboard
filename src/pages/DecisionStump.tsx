import { useMemo, useState } from 'react'
import { GitFork } from 'lucide-react'
import { useData } from '../context/DataContext'
import { PageHeader } from '../components/ui/PageHeader'
import { ChartCard } from '../components/charts/ChartParts'
import { DecisionTree } from '../components/model/DecisionTree'
import { Card, SectionTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Callout, Select, Stat } from '../components/ui/Misc'
import { DataGrid, GridCol } from '../components/tables/DataGrid'
import { BarsChart } from '../components/charts/Charts'
import { C } from '../lib/format'

export default function DecisionStump() {
  const d = useData().data!; const st = d.stumps; const m = d.model
  const [round, setRound] = useState(1)
  const s = st[round - 1]
  const cols: GridCol[] = useMemo(() => [{ id: 'r', header: 'Round', accessor: (r) => r.round, numeric: true }, { id: 'f', header: 'Split Feature', accessor: (r) => r.feature, render: (v) => <b>{v}</b> },
    { id: 't', header: 'Threshold', accessor: (r) => (r.is_binary ? 0.5 : r.threshold_original), numeric: true, render: (v) => (+v).toFixed(2) },
    { id: 'l', header: '≤ leaf', accessor: (r) => r.left.predicted, render: (v) => <Badge tone={v === 1 ? 'rose' : 'mint'}>{v === 1 ? '+1' : '−1'}</Badge> },
    { id: 'rg', header: '> leaf', accessor: (r) => r.right.predicted, render: (v) => <Badge tone={v === 1 ? 'rose' : 'mint'}>{v === 1 ? '+1' : '−1'}</Badge> },
    { id: 'e', header: 'ε', accessor: (r) => r.error, numeric: true, render: (v) => v.toFixed(4) }, { id: 'a', header: 'α', accessor: (r) => r.alpha, numeric: true, render: (v) => v.toFixed(4) }], [])
  const usage = Object.entries(st.reduce((a: any, x) => ((a[x.feature] = (a[x.feature] || 0) + 1), a), {})).map(([feature, n]) => ({ feature, n: n as number })).sort((a, b) => b.n - a.n)
  return (
    <div>
      <PageHeader title="Visualisasi Decision Stump" subtitle="Pohon keputusan satu-level (weak learner) yang diambil langsung dari model AdaBoost final"
        badge={<Badge tone="rose" dot>Tree dari model aktual</Badge>}
        actions={<Select label="Estimator ke-" value={String(round)} onChange={(v) => setRound(+v)} options={st.map((x) => ({ value: String(x.round), label: `Round ${x.round} — ${x.feature}` }))} />} />
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard className="lg:col-span-2" title={`Decision Stump · Round ${s.round} dari ${st.length}`} subtitle={`Split pada "${s.feature}"`}
          actions={<input type="range" min={1} max={st.length} value={round} onChange={(e) => setRound(+e.target.value)} className="w-32 accent-primary" aria-label="Pilih ronde" />}>
          <DecisionTree s={s} />
        </ChartCard>
        <Card className="space-y-3"><SectionTitle title="Panel Informasi" icon={<GitFork size={18} />} />
          <Stat label="Weak learner" value={<span className="text-base">DecisionTreeClassifier</span>} /><Stat label="Maximum depth" value={m.max_depth} />
          <Stat label="Feature yang digunakan" value={<span className="text-base">{s.feature}</span>} sub={s.is_binary ? 'fitur biner (threshold 0.5)' : `threshold ${s.threshold_original.toFixed(2)} (satuan asli)`} />
          <div className="grid grid-cols-2 gap-3"><Stat label="Weighted error ε" value={s.error.toFixed(4)} color={C.rose} /><Stat label="Model weight α" value={s.alpha.toFixed(4)} color={C.primary} /></div>
          <div className="rounded-2xl border border-line bg-soft/50 p-3 text-sm"><p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-muted">Prediksi tiap leaf</p>
            <p>≤ threshold → <b>{s.left.predicted === 1 ? '+1 (Dry Eye)' : '−1 (No Dry Eye)'}</b></p><p>&gt; threshold → <b>{s.right.predicted === 1 ? '+1 (Dry Eye)' : '−1 (No Dry Eye)'}</b></p></div>
        </Card>
      </div>
      <div className="mt-4"><Callout tone="primary" title="Konfigurasi model">Pohon di atas berasal dari model final yang dilatih pada seluruh dataset ({d.meta.total_rows.toLocaleString()} baris) yang sudah di-SMOTE ({d.smote.samples_after.toLocaleString()} sampel), {m.n_estimators} estimator, random_state {m.random_state}. Model 5-Fold CV memiliki stump per-fold. 
        Fitur numerik dilatih pada skala log1p + Min-Max, threshold ditampilkan kembali dalam satuan asli (expm1 dari inversi Min-Max). "samples" dan "gini" berasal dari weighted tree pada ronde tersebut (value = proporsi berbobot [−1, +1]).</Callout></div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <ChartCard className="lg:col-span-1" title="Fitur yang dipilih stump" subtitle={`Frekuensi dari ${st.length} stump`}><BarsChart data={usage} xKey="feature" horizontal height={Math.max(260, usage.length * 28)} series={[{ key: 'n', name: 'Jumlah stump', color: C.rose }]} labels /></ChartCard>
        <Card className="lg:col-span-2"><SectionTitle title={`Seluruh ${st.length} stump`} subtitle="Klik baris untuk menampilkan pohonnya" />
          <DataGrid data={st} columns={cols} filename="decision_stumps" defaultPageSize={10} pageSizes={[10, 25, 50]} maxHeight={420} onRowClick={(r) => { setRound(r.round); window.scrollTo({ top: 0, behavior: 'smooth' }) }} /></Card>
      </div>
    </div>
  )
}
