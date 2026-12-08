import { useMemo, useState } from 'react'
import { Boxes, Database, Flag, GitFork, RefreshCw, Scale3d, Split } from 'lucide-react'
import { useData } from '../context/DataContext'
import { PageHeader } from '../components/ui/PageHeader'
import { FlowStrip } from '../components/viz/Pipeline'
import { ChartCard } from '../components/charts/ChartParts'
import { LinesChart } from '../components/charts/Charts'
import { Badge } from '../components/ui/Badge'
import { Accordion, Stat } from '../components/ui/Misc'
import { Card, SectionTitle } from '../components/ui/Card'
import { DataGrid, GridCol } from '../components/tables/DataGrid'
import { Segmented } from '../components/ui/Tabs'
import { C } from '../lib/format'

const FC = [C.primary, C.sky, C.mint, C.amber, C.rose]
export default function Training() {
  const d = useData().data!; const m = d.model
  const [fold, setFold] = useState('1')
  const rounds = d.rounds
  const one = rounds.filter((r) => r.fold === +fold)
  const cfg = [['Algorithm', `${m.algorithm} (${m.sklearn_algorithm})`], ['Weak Learner', 'Decision Tree'], ['Maximum Depth', m.max_depth], ['Number of Estimators', m.n_estimators], ['Learning Rate', m.learning_rate], ['Random State', m.random_state], ['Cross Validation', '5-Fold (Stratified)'], ['Balancing', `SMOTE (k=${d.smote.params.k_neighbors})`]]
  const byRound = useMemo(() => Array.from({ length: m.n_estimators }, (_, i) => {
    const o: any = { round: i + 1 }; rounds.filter((r) => r.round === i + 1).forEach((r) => { o[`e${r.fold}`] = r.error; o[`a${r.fold}`] = r.alpha }); return o }), [rounds, m])
  const cols: GridCol[] = useMemo(() => [{ id: 'fold', header: 'Fold', accessor: (r) => r.fold, numeric: true }, { id: 'round', header: 'Round', accessor: (r) => r.round, numeric: true },
    { id: 'err', header: 'Weighted Error (ε)', accessor: (r) => r.error, numeric: true, render: (v) => v.toFixed(6) }, { id: 'al', header: 'Model Weight (α)', accessor: (r) => r.alpha, numeric: true, render: (v) => v.toFixed(6) },
    { id: 'wl', header: 'Weak Learner', accessor: (r) => r.feature, render: (v) => <span>Stump · <b>{v}</b></span> }, { id: 'st', header: 'Status', accessor: () => 'Training', render: () => <Badge tone="mint" dot>Trained</Badge> }], [])
  const stats = (rs: typeof rounds) => ({ minE: Math.min(...rs.map((r) => r.error)), maxE: Math.max(...rs.map((r) => r.error)), sumA: rs.reduce((s, r) => s + r.alpha, 0) })
  const st = stats(one)

  return (
    <div>
      <PageHeader title="AdaBoost Model Training" subtitle="Decision Stump as Weak Learner" badge={<Badge tone="primary" dot>Adaboost (Mechine Learning)</Badge>} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cfg.map(([k, v], i) => <Card key={k as string} hover pad={false} className="p-4"><p className="text-[11px] font-bold uppercase tracking-wider text-muted">{k}</p><p className="mt-1 text-lg font-extrabold" style={{ color: FC[i % 5] }}>{String(v)}</p></Card>)}
      </div>
     
      <div className="mt-5"><FlowStrip steps={[{ label: 'Dataset', sub: `${d.meta.total_rows.toLocaleString()} baris`, icon: <Database size={20} />, color: C.sky }, { label: 'Training Data', sub: '4 dari 5 fold + SMOTE', icon: <Split size={20} />, color: C.primary },
        { label: 'Decision Stump', sub: 'max_depth = 1', icon: <GitFork size={20} />, color: C.rose }, { label: 'Bobot AdaBoost', sub: 'ε → α = ln((1−ε)/ε)', icon: <Scale3d size={20} />, color: C.amber },
        { label: 'Iterasi', sub: `${m.n_estimators} ronde`, icon: <RefreshCw size={20} />, color: C.violet }, { label: 'Prediksi Akhir', sub: 'voting berbobot sign(Σαh)', icon: <Flag size={20} />, color: C.mint }]} /></div>

      <div className="mt-5 flex flex-wrap items-center gap-3"><span className="text-sm font-bold text-muted">Fold:</span>
        <Segmented value={fold} onChange={setFold} options={[1, 2, 3, 4, 5].map((f) => ({ id: String(f), label: `Fold ${f}` }))} /></div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3"><Stat label="Error terkecil (ε)" value={st.minE.toFixed(4)} color={C.mint} /><Stat label="Error terbesar (ε)" value={st.maxE.toFixed(4)} color={C.rose} /><Stat label="Σ α (bobot total)" value={st.sumA.toFixed(3)} color={C.primary} /></div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <ChartCard title={`Weighted Error (ε) per ronde — Fold ${fold}`} subtitle="Geser slider di bawah chart untuk zoom"><LinesChart area data={one} xKey="round" series={[{ key: 'error', name: 'Weighted error ε', color: C.rose }]} brush height={290} yDomain={['auto', 'auto']} /></ChartCard>
        <ChartCard title={`Model Weight (α) per ronde — Fold ${fold}`} subtitle="α = ln((1−ε)/ε) (SAMME, 2 kelas)"><LinesChart area data={one} xKey="round" series={[{ key: 'alpha', name: 'Alpha α', color: C.primary }]} brush height={290} yDomain={['auto', 'auto']} /></ChartCard>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Perbandingan Weighted Error antar fold" subtitle="Lima fold pada setiap ronde"><LinesChart data={byRound} xKey="round" series={[1, 2, 3, 4, 5].map((f) => ({ key: `e${f}`, name: `Fold ${f}`, color: FC[f - 1] }))} height={290} brush yDomain={['auto', 'auto']} /></ChartCard>
        <ChartCard title="Perbandingan Model Weight antar fold"><LinesChart data={byRound} xKey="round" series={[1, 2, 3, 4, 5].map((f) => ({ key: `a${f}`, name: `Fold ${f}`, color: FC[f - 1] }))} height={290} brush yDomain={['auto', 'auto']} /></ChartCard>
      </div>

      <div className="mt-4 space-y-3"><h3 className="px-1 text-base font-extrabold">Detail ronde awal: Fold {fold}</h3>
        {one.slice(0, 3).map((r) => (
          <Accordion key={r.round} defaultOpen={r.round === 1} title={`Round ${r.round}`} subtitle={`Weak learner: Decision Stump pada "${r.feature}"`} right={<Badge tone="mint" dot>Training</Badge>}>
            <div className="grid gap-3 sm:grid-cols-4"><Stat label="Weighted Error (ε)" value={r.error.toFixed(6)} color={C.rose} /><Stat label="Model Weight (α)" value={r.alpha.toFixed(6)} color={C.primary} /><Stat label="Weak Learner" value={<span className="text-base">Stump</span>} sub={r.feature} /><Stat label="Status" value={<span className="text-base">Training</span>} /></div>
          </Accordion>))}
        <p className="px-1 text-xs text-muted">Dan seterusnya hingga ronde {m.n_estimators}, lihat tabel keseluruhan di bawah.</p></div>

      <Card className="mt-4"><SectionTitle title="Tabel Ronde AdaBoost" subtitle={`Fold · Round · Weighted Error · Model Weight — ${rounds.length} baris (5 fold × ${m.n_estimators} ronde)`} />
        <DataGrid data={rounds} columns={cols} filename="adaboost_rounds" defaultPageSize={10} pageSizes={[10, 25, 50, 250]} maxHeight={480} columnFilters /></Card>
    </div>
  )
}
