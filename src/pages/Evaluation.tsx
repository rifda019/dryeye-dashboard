import { useMemo, useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { useData } from '../context/DataContext'
import { PageHeader } from '../components/ui/PageHeader'
import { ChartCard } from '../components/charts/ChartParts'
import { BarsChart, DonutChart } from '../components/charts/Charts'
import { ConfusionMatrix } from '../components/model/ConfusionMatrix'
import { Card, SectionTitle } from '../components/ui/Card'
import { AnimatedNumber } from '../components/ui/Kpi'
import { DataGrid, GridCol } from '../components/tables/DataGrid'
import { Callout, Stat } from '../components/ui/Misc'
import { Badge, TargetBadge } from '../components/ui/Badge'
import { Segmented } from '../components/ui/Tabs'
import { C, pct } from '../lib/format'

export default function Evaluation() {
  const d = useData().data!; const e = d.evaluation; const cm = e.confusion; const m = e.metrics; const p = e.prediction
  const [scope, setScope] = useState('all')
  const f = d.cv.folds
  const use = scope === 'all' ? cm : (() => { const x = f[+scope - 1]; return { TP: x.tp, TN: x.tn, FP: x.fp, FN: x.fn } })()
  const mt = useMemo(() => { const { TP, TN, FP, FN } = use; const t = TP + TN + FP + FN; const pr = TP / (TP + FP) || 0, rc = TP / (TP + FN) || 0
    return { accuracy: (TP + TN) / t, precision: pr, recall: rc, f1: (2 * pr * rc) / (pr + rc) || 0, specificity: TN / (TN + FP) || 0, sensitivity: rc } }, [use])
  const cards = [['Accuracy', mt.accuracy, '#60A5FA'], ['Precision', mt.precision, '#A78BFA'], ['Recall', mt.recall, '#34D399'], ['F1 Score', mt.f1, '#FB923C'], ['Specificity', mt.specificity, '#2DD4BF'], ['Sensitivity', mt.sensitivity, '#34D399']] as const
  const foldMetrics = f.map((x) => ({ fold: `Fold ${x.fold}`, Accuracy: +(x.test_accuracy * 100).toFixed(2), Precision: +(x.precision * 100).toFixed(2), Recall: +(x.recall * 100).toFixed(2), F1: +(x.f1 * 100).toFixed(2), Specificity: +(x.specificity * 100).toFixed(2) }))
  const cols: GridCol[] = useMemo(() => [{ id: 'i', header: '#', accessor: (r) => r.idx, numeric: true }, { id: 'fo', header: 'Test Fold', accessor: (r) => r.fold, numeric: true },
    { id: 'a', header: 'Actual', accessor: (r) => r.actual, render: (v) => <TargetBadge v={v} /> }, { id: 'p', header: 'Predicted', accessor: (r) => r.predicted, render: (v) => <TargetBadge v={v} /> },
    { id: 'c', header: 'Confidence', accessor: (r) => r.confidence, numeric: true, render: (v) => pct(v) },
    { id: 'ok', header: 'Result', accessor: (r) => (r.correct ? 'Correct' : 'Incorrect'), render: (_v, r) => <Badge tone={r.correct ? 'mint' : 'rose'} dot>{r.correct ? 'Correct' : 'Incorrect'}</Badge> }], [])
  const avp = [{ name: 'Positive (+1)', Actual: p.actual_pos, Predicted: p.pred_pos }, { name: 'Negative (−1)', Actual: p.actual_neg, Predicted: p.pred_neg }]
  return (
    <div>
      <PageHeader title="Evaluasi Model" subtitle="Hasil evaluasi klasifikasi dari prediksi out-of-fold."
        actions={<Segmented value={scope} onChange={setScope} options={[{ id: 'all', label: 'Gabungan 5 Fold' }, ...f.map((x) => ({ id: String(x.fold), label: `F${x.fold}` }))]} />} />
      <div className="grid gap-4 lg:grid-cols-5">
        <ChartCard className="lg:col-span-3" title="Confusion Matrix" subtitle={scope === 'all' ? `Gabungan prediksi test seluruh fold · n = ${(cm.TP + cm.TN + cm.FP + cm.FN).toLocaleString()}` : `Fold ${scope}`}>
          <ConfusionMatrix {...use} /></ChartCard>
        <Card className="lg:col-span-2"><SectionTitle title="Komponen" />
          <div className="grid grid-cols-2 gap-3"><Stat label="True Positive (TP)" value={use.TP.toLocaleString()} color={C.primary} /><Stat label="True Negative (TN)" value={use.TN.toLocaleString()} color={C.primary} /><Stat label="False Positive (FP)" value={use.FP.toLocaleString()} color={C.rose} /><Stat label="False Negative (FN)" value={use.FN.toLocaleString()} color={C.rose} /></div>
          <p className="mt-4 text-xs leading-relaxed text-muted">Positive = Dry Eye Disease (Y / +1) · Negative = No Dry Eye (N / −1). Specificity = TN/(TN+FP), Sensitivity = Recall = TP/(TP+FN).</p></Card>
      </div>

      <h3 className="mb-3 mt-6 px-1 text-base font-extrabold">Performance Summary</h3>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {cards.map(([k, v, c], i) => (
          <Card key={k} hover pad={false} className="relative overflow-hidden p-4"><div className="absolute inset-x-0 top-0 h-1" style={{ background: c }} />
            <p className="text-xs font-bold uppercase tracking-wider text-muted">{k}</p><p className="mt-1 text-3xl font-extrabold" style={{ color: c }}><AnimatedNumber key={`${scope}${k}`} value={v * 100} decimals={2} suffix="%" /></p>
            <div className="mt-3 h-1.5 rounded-full bg-soft"><div className="h-full rounded-full transition-all duration-700" style={{ width: `${v * 100}%`, background: c }} /></div></Card>))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Metrik per-Fold" subtitle="Perbandingan metrik pada tiap fold (%)"><BarsChart data={foldMetrics} xKey="fold" height={300} yDomain={[0, 100]} yFmt={(v) => `${v}%`}
          series={[{ key: 'Accuracy', name: 'Accuracy', color: '#60A5FA' }, { key: 'Precision', name: 'Precision', color: '#A78BFA' }, { key: 'Recall', name: 'Recall', color: '#34D399' }, { key: 'F1', name: 'F1', color: '#FB923C' }, { key: 'Specificity', name: 'Specificity', color: '#2DD4BF' }]} /></ChartCard>
        <ChartCard title="Aktual vs Prediksi" subtitle="Jumlah sampel per kelas (gabungan out-of-fold)"><BarsChart data={avp} xKey="name" height={300} series={[{ key: 'Actual', name: 'Aktual', color: C.primary }, { key: 'Predicted', name: 'Prediksi', color: C.sky }]} labels /></ChartCard>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <ChartCard title="Benar vs Tidak benar" subtitle="Hasil prediksi"><DonutChart height={260} data={[{ name: 'Benar', value: p.correct, color: C.mint }, { name: 'Tidak Benar', value: p.incorrect, color: C.rose }]} centerValue={pct(p.correct / (p.correct + p.incorrect), 1)} centerLabel="Benar" /></ChartCard>
        <ChartCard className="lg:col-span-2" title="Kepercayaan Prediksi" subtitle={`Rata-rata ${pct(p.mean_confidence)} · benar ${pct(p.mean_conf_correct)} · salah ${pct(p.mean_conf_incorrect)} (probabilitas kelas terpilih dari AdaBoost)`}>
          <BarsChart data={p.conf_bins} xKey="range" stacked height={260} series={[{ key: 'correct', name: 'Benar', color: C.mint }, { key: 'incorrect', name: 'Tidak Benar', color: C.rose }]} /></ChartCard>
      </div>

      <Card className="mt-4"><SectionTitle title="Prediksi per-Sampel Data" subtitle="300 sampel data pertama, prediksi out-of-fold" icon={<CheckCircle2 size={18} />} />
        <DataGrid data={p.sample} columns={cols} filename="predictions_sample" defaultPageSize={10} columnFilters maxHeight={460} /></Card>
      <div className="mt-4"><Callout tone="primary" title="Perhitungan Metrik">Semua metrik dihitung dari prediksi nyata model pada data testing di tiap fold.</Callout></div>
    </div>
  )
}
