import { Link } from 'react-router-dom'
import { ArrowRight, Boxes, CircleSlash, Copy, Database, Hash, Layers, ListChecks, Rows3, Type, Gauge, TestTube2 } from 'lucide-react'
import { useData } from '../context/DataContext'
import { PageHeader } from '../components/ui/PageHeader'
import { KpiCard } from '../components/ui/Kpi'
import { ChartCard } from '../components/charts/ChartParts'
import { BarsChart, DonutChart, LinesChart, ReferenceLine } from '../components/charts/Charts'
import { Badge } from '../components/ui/Badge'
import { Callout, Stat } from '../components/ui/Misc'
import { C, pct, fmt } from '../lib/format'
import { Segmented } from '../components/ui/Tabs'
import { useState } from 'react'

export default function Overview() {
  const { data } = useData(); const d = data!
  const m = d.meta
  const [tgtView, setTgtView] = useState('donut')
  const cv = d.cv.summary
  const kpis = [
    { label: 'Total Dataset', value: m.total_rows, icon: <Database size={22} />, tone: 'primary', hint: 'baris data' },
    { label: 'Total Fitur', value: m.raw_columns - 1, icon: <Boxes size={22} />, tone: 'sky', hint: `${m.features_after} fitur setelah preprocessing` },
    { label: 'Fitur Numerik', value: m.numerical_features, icon: <Hash size={22} />, tone: 'mint', hint: 'Blood pressure → Systolic + Diastolic' },
    { label: 'Fitur Kategorikal', value: m.categorical_features, icon: <Type size={22} />, tone: 'violet', hint: 'Gender + 13 fitur biner Y/N' },
    { label: 'Missing Values', value: m.missing_values, icon: <CircleSlash size={22} />, tone: 'amber', hint: `${m.completeness}% data lengkap` },
    { label: 'Data Duplikat', value: m.duplicates, icon: <Copy size={22} />, tone: 'rose', hint: 'baris duplikat penuh' },
    { label: 'Data Training', value: m.train_per_fold, icon: <Layers size={22} />, tone: 'sky', hint: 'per fold (80%) sebelum SMOTE' },
    { label: 'Data Testing', value: m.test_per_fold, icon: <TestTube2 size={22} />, tone: 'primary', hint: 'per fold (20%)' },
  ]
  const tgt = [{ name: 'Y · Dry Eye', value: m.target_y, color: C.pos }, { name: 'N · No Dry Eye', value: m.target_n, color: C.neg }]
  const numeric = Object.entries(d.numeric_stats)
  const catBars = Object.entries(d.categorical_stats).filter(([k]) => k !== 'Target').map(([k, v]) => {
    const yes = v.values.find((x) => x.value === 'Y' || x.value === 'M')
    return { feature: k, pct: yes ? yes.pct : 0 }
  }).sort((a, b) => b.pct - a.pct)
  const folds = d.cv.folds.map((f) => ({ fold: `Fold ${f.fold}`, test: +(f.test_accuracy * 100).toFixed(2), train: +(f.train_accuracy * 100).toFixed(2) }))
  const miss = d.profiling.map((p) => ({ feature: p.feature, complete: 100 - p.missing_pct }))

  return (
    <div>
      <PageHeader badge={<Badge tone="primary" dot> Hasil Perhitungan Data Dry Eye Disease</Badge>} title="Dry Eye Disease Analysis" subtitle="Analisis data interaktif dan evaluasi model"
        actions={<Link to="/cross-validation" className="btn btn-primary">Lihat hasil model <ArrowRight size={16} /></Link>} />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">{kpis.map((k, i) => <KpiCard key={k.label} {...k} index={i} />)}</div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <ChartCard title="Distribusi Data Dry Eye Disease" subtitle="Perbandingan kelas Y dan N" className="lg:col-span-1"
          actions={<Segmented value={tgtView} onChange={setTgtView} options={[{ id: 'donut', label: 'Donut' }, { id: 'bar', label: 'Bar' }]} />}
          footer={<>Rasio kelas Y : N = <b className="text-ink">{(m.target_y / m.target_n).toFixed(2)} : 1</b> — dataset tidak seimbang.</>}>
          {tgtView === 'donut'
            ? <DonutChart data={tgt} centerValue={pct(m.target_y / m.total_rows, 1)} centerLabel="kelas Y" />
            : <BarsChart data={tgt.map((t) => ({ name: t.name, jumlah: t.value }))} xKey="name" series={[{ key: 'jumlah', name: 'Jumlah', color: C.primary }]} colorByPoint={[C.pos, C.neg]} labels height={260} />}
        </ChartCard>

        <ChartCard title="Fitur Kategorikal" subtitle="Persentase nilai 'Yes' (Gender: Male)" className="lg:col-span-2">
          <BarsChart data={catBars} xKey="feature" series={[{ key: 'pct', name: '% Yes', color: C.violet }]} horizontal height={300} yFmt={(v) => `${v.toFixed(0)}%`} yDomain={[0, 100]} labels />
        </ChartCard>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <ChartCard title="Ringkasan Fitur Numerik" subtitle="Mean (titik), rentang Q1–Q3 (pita), min–max (garis)" className="lg:col-span-2">
          <div className="space-y-2.5">
            {numeric.map(([k, s]) => {
              const sc = (v: number) => ((v - s.min) / (s.max - s.min)) * 100
              return (
                <div key={k} className="grid grid-cols-[110px_1fr_92px] items-center gap-3 text-sm sm:grid-cols-[150px_1fr_130px]" title={`${k}: mean ${s.mean}, median ${s.median}, std ${s.std}`}>
                  <span className="truncate font-semibold">{k}</span>
                  <div className="relative h-3 rounded-full bg-soft">
                    <div className="absolute inset-y-0 rounded-full bg-primary/25" style={{ left: `${sc(s.q1)}%`, width: `${sc(s.q3) - sc(s.q1)}%` }} />
                    <div className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-primary shadow" style={{ left: `${sc(s.mean)}%` }} />
                  </div>
                  <span className="text-right text-xs tabular-nums text-muted"><b className="text-ink">{fmt(s.mean, 1)}</b> ({fmt(s.min, 0)}–{fmt(s.max, 0)})</span>
                </div>)
            })}
          </div>
        </ChartCard>

        <ChartCard title="Kelengkapan Data" subtitle="Kelengkapan data seluruh kolom">
          <DonutChart data={[{ name: 'Terisi', value: m.total_rows * m.raw_columns - m.missing_values, color: C.mint }, { name: 'Missing', value: Math.max(m.missing_values, 0.0001), color: C.rose }]}
            centerValue={`${m.completeness}%`} centerLabel="lengkap" height={250} />
          <div className="mt-2 grid grid-cols-2 gap-2"><Stat label="Kolom lengkap" value={`${miss.filter((x) => x.complete === 100).length}/${miss.length}`} /><Stat label="Missing Value" value={m.missing_values} /></div>
        </ChartCard>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <ChartCard title="Ringkasan Hasil Model" subtitle={`AdaBoost + Decision Stump · ${d.model.n_estimators} estimator · 5-Fold Cross Validation`} className="lg:col-span-2"
          actions={<Link to="/evaluation" className="btn text-xs">Detail evaluasi <ArrowRight size={14} /></Link>}>
          <LinesChart area data={folds} xKey="fold" series={[{ key: 'test', name: 'Testing acc (%)', color: C.primary }, { key: 'train', name: 'Training acc (%)', color: C.sky }]} yFmt={(v) => `${v}%`} yDomain={[40, 80]} height={250} />
        </ChartCard>
        <div className="card card-pad space-y-3">
          <h3 className="text-base font-extrabold">Performa Rata-rata</h3>
          <Stat label="Rata-rata akurasi 5-Fold" value={pct(cv.mean_accuracy)} color={C.primary} sub={`± ${pct(cv.std_accuracy)} antar fold`} />
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Precision" value={pct(d.evaluation.metrics.precision)} color={C.violet} /><Stat label="Recall" value={pct(d.evaluation.metrics.recall)} color={C.mint} />
            <Stat label="F1 Score" value={pct(d.evaluation.metrics.f1)} color={C.amber} /><Stat label="Specificity" value={pct(d.evaluation.metrics.specificity)} color={C.teal} />
          </div>
          <Callout tone="amber" title="Catatan interpretasi">
            Akurasi {pct(cv.mean_accuracy, 1)} berada di bawah baseline kelas mayoritas ({pct(cv.baseline_majority, 1)}).
          </Callout>
        </div>
      </div>
    </div>
  )
}
