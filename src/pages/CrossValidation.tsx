import { useMemo } from 'react'
import { Award, Gauge, TrendingDown, TrendingUp } from 'lucide-react'
import { motion } from 'framer-motion'
import { useData } from '../context/DataContext'
import { PageHeader } from '../components/ui/PageHeader'
import { KpiCard } from '../components/ui/Kpi'
import { ChartCard } from '../components/charts/ChartParts'
import { BarsChart } from '../components/charts/Charts'
import { Card, SectionTitle } from '../components/ui/Card'
import { DataGrid, GridCol } from '../components/tables/DataGrid'
import { Callout, Stat } from '../components/ui/Misc'
import { Badge } from '../components/ui/Badge'
import { C, pct } from '../lib/format'

export default function CrossValidation() {
  const d = useData().data!; const f = d.cv.folds; const s = d.cv.summary
  const chart = f.map((x) => ({ fold: `Fold ${x.fold}`, acc: +(x.test_accuracy * 100).toFixed(2), tr: +(x.train_accuracy * 100).toFixed(2) }))
  const cols: GridCol[] = useMemo(() => [{ id: 'f', header: 'Fold', accessor: (r) => `Fold ${r.fold}`, render: (v) => <b>{v}</b> },
    { id: 'tr', header: 'Training Data', accessor: (r) => r.train_count, numeric: true, render: (v) => v.toLocaleString() }, { id: 'te', header: 'Testing Data', accessor: (r) => r.test_count, numeric: true, render: (v) => v.toLocaleString() },
    { id: 'tra', header: 'Training Accuracy', accessor: (r) => r.train_accuracy, numeric: true, render: (v) => pct(v) }, { id: 'tea', header: 'Testing Accuracy', accessor: (r) => r.test_accuracy, numeric: true, render: (v) => <b className="text-primary">{pct(v)}</b> }], [])
  return (
    <div>
      <PageHeader title="Cross Validation" subtitle="Stratified 5-Fold Cross Validation · AdaBoost + Decision Stump + SMOTE" />
      <ChartCard title="Pembagian Dataset per Fold" subtitle="Setiap fold bergantian menjadi data testing, sisanya menjadi data training (SMOTE diterapkan pada data training)"
        actions={<div className="flex gap-2"><Badge tone="sky" dot>Training</Badge><Badge tone="violet" dot>Testing</Badge></div>}>
        <div className="space-y-3">
          {f.map((x, r) => (
            <div key={x.fold} className="grid grid-cols-[64px_1fr] items-center gap-3 sm:grid-cols-[80px_1fr_190px]">
              <span className="text-sm font-extrabold">Fold {x.fold}</span>
              <div className="grid grid-cols-5 gap-1.5">{[1, 2, 3, 4, 5].map((seg) => (
                <motion.div key={seg} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: r * 0.07 + seg * 0.03 }} style={{ originX: 0, background: seg === x.fold ? C.test : C.train }}
                  className="grid h-10 place-items-center rounded-lg text-[11px] font-bold text-white shadow-sm" title={seg === x.fold ? `Testing · ${x.test_count.toLocaleString()} sampel` : 'Training'}>{seg === x.fold ? 'Test' : 'Train'}</motion.div>))}</div>
              <span className="hidden text-xs text-muted sm:block"><b className="text-ink">{x.train_count.toLocaleString()}</b> train · <b className="text-ink">{x.test_count.toLocaleString()}</b> test</span>
            </div>))}
        </div>
      </ChartCard>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <KpiCard index={0} label="Rata-rata accuracy 5-Fold" value={s.mean_accuracy * 100} decimals={2} suffix="%" icon={<Gauge size={22} />} tone="primary" hint={`± ${(s.std_accuracy * 100).toFixed(2)} std`} />
        <KpiCard index={1} label={`Fold Terbaik (Fold ${s.best_fold})`} value={s.max_accuracy * 100} decimals={2} suffix="%" icon={<Award size={22} />} tone="mint" />
        <KpiCard index={2} label={`Fold Terburuk (Fold ${s.worst_fold})`} value={s.min_accuracy * 100} decimals={2} suffix="%" icon={<TrendingDown size={22} />} tone="rose" />
        <KpiCard index={3} label="Konsistensi Fold" value={s.consistency * 100} decimals={2} suffix="%" icon={<TrendingUp size={22} />} tone="amber" hint="1 − (max − min)" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <ChartCard title="Accuracy per Fold" subtitle="Testing accuracy (%) dengan garis rata-rata" className="lg:col-span-2">
          <BarsChart data={chart} xKey="fold" series={[{ key: 'acc', name: 'Testing accuracy', color: C.primary }, { key: 'tr', name: 'Training accuracy', color: C.sky }]} yFmt={(v) => `${v}%`} yDomain={[40, 80]} labels height={310} />
        </ChartCard>
        <Card className="space-y-3"><SectionTitle title="Statistik Accuracy" />
          <Stat label="Average" value={pct(s.mean_accuracy)} color={C.primary} /><div className="grid grid-cols-2 gap-3"><Stat label="Min" value={pct(s.min_accuracy)} color={C.rose} /><Stat label="Max" value={pct(s.max_accuracy)} color={C.mint} /></div>
          <Stat label="Rata-rata training accuracy" value={pct(s.mean_train_accuracy)} color={C.sky} /></Card>
      </div>

      <Card className="mt-4"><SectionTitle title="Fold Performance" subtitle="Training accuracy dihitung pada data training asli (tanpa sampel sintetis)." />
        <DataGrid data={f} columns={cols} filename="fold_performance" pageSizes={[5]} maxHeight={320} /></Card>
      <div className="mt-4"><Callout tone="amber" title="Interpretasi">Rata-rata akurasi {pct(s.mean_accuracy)} lebih rendah daripada baseline "selalu tebak Y" ({pct(s.baseline_majority)}). Karena SMOTE menyeimbangkan training, model tidak lagi condong ke Y sehingga akurasi turun, tetapi specificity naik. Angka di atas adalah hasil nyata dari data ini, bukan simulasi.</Callout></div>
    </div>
  )
}
