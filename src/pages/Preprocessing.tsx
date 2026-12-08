import { ReactNode, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Check, ChevronDown, ChevronsDownUp, ChevronsUpDown, Minus } from 'lucide-react'
import { useData } from '../context/DataContext'
import { PageHeader } from '../components/ui/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Select, Stat, Callout } from '../components/ui/Misc'
import { PreviewTable } from '../components/viz/PreviewTable'
import { ChartCard } from '../components/charts/ChartParts'
import { BarsChart, HistogramChart } from '../components/charts/Charts'
import { BoxPlot } from '../components/charts/BoxPlot'
import { DataGrid, GridCol } from '../components/tables/DataGrid'
import { C, cls, fmt } from '../lib/format'
import { AnimatePresence } from 'framer-motion'

const toneOf: Record<string, string> = { done: 'mint', applied: 'primary', skipped: 'gray' }

function Mapping({ m }: { m: { source: string; target: number }[] }) {
  return (
    <div className="flex flex-wrap gap-3">{m.map((x) => (
      <div key={x.source} className="flex items-center gap-3 rounded-2xl border border-line bg-soft/60 px-4 py-3">
        <span className="rounded-lg bg-surface px-3 py-1 text-lg font-extrabold shadow-card">{x.source}</span><ArrowRight className="text-primary" size={18} />
        <span className="rounded-lg bg-primary px-3 py-1 text-lg font-extrabold text-white shadow-glow">{x.target > 0 ? `+${x.target}` : x.target}</span></div>))}</div>)
}
const BA = ({ before, after, cols }: { before: any; after: any; cols: string[] }) => (
  <div className="grid gap-4 lg:grid-cols-2">
    <PreviewTable rows={before} cols={cols} title="Sebelum" tone="rose" /><PreviewTable rows={after} cols={cols} title="Sesudah" tone="mint" /></div>)

function Detail({ s }: { s: any }) {
  const d = useData().data!; const p = d.preprocessing
  const [feat, setFeat] = useState('Age')
  const feats = p.features.filter((f: string) => d.numeric_stats[f])
  switch (s.key) {
    case 'target': {
      const bc = s.before_counts, ac = s.after_counts
      return (<div className="space-y-4"><Mapping m={s.mapping} />
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard title="Sebelum" subtitle="Label asli"><BarsChart height={180} data={Object.entries(bc).map(([k, v]) => ({ k, v }))} xKey="k" series={[{ key: 'v', name: 'Jumlah', color: C.primary }]} colorByPoint={[C.pos, C.neg]} labels /></ChartCard>
          <ChartCard title="Sesudah" subtitle="Label polaritas"><BarsChart height={180} data={Object.entries(ac).map(([k, v]) => ({ k, v }))} xKey="k" series={[{ key: 'v', name: 'Jumlah', color: C.primary }]} colorByPoint={[C.pos, C.neg]} labels /></ChartCard></div>
        <BA before={s.preview_before} after={s.preview_after} cols={s.preview_cols} /></div>)
    }
    case 'bp':
      return (<div className="space-y-4"><BA before={s.preview_before} after={s.preview_after} cols={['Blood pressure']} />
        <PreviewTable rows={s.preview_after} cols={s.preview_cols} title="Hasil pemisahan" tone="primary" />
        <div className="grid gap-3 sm:grid-cols-4"><Stat label="Systolic min" value={s.stats.systolic_min} /><Stat label="Systolic max" value={s.stats.systolic_max} /><Stat label="Diastolic min" value={s.stats.diastolic_min} /><Stat label="Diastolic max" value={s.stats.diastolic_max} /></div></div>)
    case 'binary':
      return (<div className="space-y-4"><Mapping m={s.mapping} /><div className="flex flex-wrap gap-2">{s.features.map((f: string) => <Badge key={f} tone="violet">{f}</Badge>)}</div>
        <BA before={s.preview_before} after={s.preview_after} cols={s.preview_cols} /></div>)
    case 'gender':
      return (<div className="space-y-4"><Mapping m={s.mapping} />
        <div className="grid gap-3 sm:grid-cols-4">{Object.entries(s.before_counts).map(([k, v]: any) => <Stat key={k} label={`${k} (asli)`} value={v.toLocaleString()} />)}{Object.entries(s.after_counts).map(([k, v]: any) => <Stat key={k} label={`${k} (encoded)`} value={v.toLocaleString()} />)}</div>
        <BA before={s.preview_before} after={s.preview_after} cols={s.preview_cols} /></div>)
    case 'missing':
      return (<div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-4"><Stat label="Missing sebelum" value={s.missing_before} color={C.rose} /><Stat label="Missing sesudah" value={s.missing_after} color={C.mint} /><Stat label="Fitur dengan missing" value={s.features_with_missing.length} /><Stat label="Strategi" value={<span className="text-base">{s.strategy}</span>} /></div>
        <Callout tone={s.applied ? 'primary' : 'mint'} title={s.applied ? 'Imputasi dijalankan' : 'Tidak ada imputasi yang dijalankan'}>{s.description}</Callout>
        <ChartCard title="Missing value per fitur (sebelum vs sesudah)"><BarsChart data={s.per_feature} xKey="feature" series={[{ key: 'before', name: 'Sebelum', color: C.rose }, { key: 'after', name: 'Sesudah', color: C.mint }]} xAngle height={280} yDomain={[0, 5]} /></ChartCard></div>)
    case 'outlier': {
      const o = p.outliers.find((x: any) => x.feature === feat)
      const lo = Math.min(o.box_before.min, o.lower), hi = Math.max(o.box_before.max, o.upper)
      const cols: GridCol[] = [{ id: 'f', header: 'Feature', accessor: (r) => r.feature }, ...['q1', 'q3', 'iqr', 'lower', 'upper', 'outliers'].map<GridCol>((k) => ({ id: k, header: k === 'lower' ? 'Lower Bound' : k === 'upper' ? 'Upper Bound' : k.toUpperCase().replace('OUTLIERS', 'Outliers'), accessor: (r) => r[k], numeric: true }))]
      return (<div className="space-y-4">
        <Callout tone={s.total_outliers ? 'amber' : 'mint'} title={s.total_outliers ? `${s.total_outliers} outlier di-clip` : 'Tidak ada outlier terdeteksi'}>Metode IQR pada {p.outliers.length} fitur numerik. {s.total_outliers === 0 && 'Seluruh nilai berada di dalam batas Q1 − 1.5·IQR dan Q3 + 1.5·IQR, sehingga data sebelum dan sesudah identik.'}</Callout>
        <Select label="Fitur" value={feat} onChange={setFeat} options={feats} />
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">{[['Q1', o.q1], ['Q3', o.q3], ['IQR', o.iqr], ['Lower Bound', o.lower], ['Upper Bound', o.upper], ['Outliers', o.outliers]].map(([k, v]: any) => <Stat key={k} label={k} value={fmt(v, 2)} />)}</div>
        <ChartCard title={`Boxplot ${feat}`} subtitle="Sebelum vs sesudah outlier handling"><BoxPlot domain={[lo, hi]} boxes={[{ label: 'Sebelum', box: o.box_before, color: C.rose }, { label: 'Sesudah', box: o.box_after, color: C.mint }]} /></ChartCard>
        <DataGrid data={p.outliers} columns={cols} filename="outlier_iqr" defaultPageSize={12} pageSizes={[12]} maxHeight={420} dense /></div>)
    }
    case 'log': {
      const l = p.log.find((x: any) => x.feature === feat)
      return (<div className="space-y-4"><Select label="Fitur" value={feat} onChange={setFeat} options={feats} />
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard title="Sebelum Log1p" subtitle={`skewness ${fmt(l.skew_before, 4)} · mean ${fmt(l.mean_before, 3)}`}><HistogramChart bins={l.hist_before} height={220} color={C.rose} /></ChartCard>
          <ChartCard title="Sesudah Log1p" subtitle={`skewness ${fmt(l.skew_after, 4)} · mean ${fmt(l.mean_after, 3)}`}><HistogramChart bins={l.hist_after} height={220} color={C.mint} /></ChartCard></div>
        <BA before={s.preview_before} after={s.preview_after} cols={s.preview_cols} />
        <Callout tone="primary" title="Catatan">Fitur pada dataset ini hampir simetris (skewness ≈ 0), sehingga log1p hanya menggeser skala dan bentuk distribusi berubah sedikit. Transformasi tetap dijalankan sesuai pipeline.</Callout></div>)
    }
    case 'scaling': {
      const sc = p.scaling.find((x: any) => x.feature === feat)
      const cols: GridCol[] = [{ id: 'f', header: 'Feature', accessor: (r) => r.feature }, { id: 'a', header: 'Min (before)', accessor: (r) => r.min_before, numeric: true }, { id: 'b', header: 'Max (before)', accessor: (r) => r.max_before, numeric: true },
        { id: 'r', header: 'Range (before)', accessor: (r) => r.range_before, numeric: true }, { id: 'c', header: 'Min (after)', accessor: (r) => r.min_after, numeric: true }, { id: 'd', header: 'Max (after)', accessor: (r) => r.max_after, numeric: true }]
      return (<div className="space-y-4"><Select label="Fitur" value={feat} onChange={setFeat} options={feats} />
        <div className="grid gap-3 sm:grid-cols-5"><Stat label="Min sebelum" value={fmt(sc.min_before, 4)} /><Stat label="Max sebelum" value={fmt(sc.max_before, 4)} /><Stat label="Range sebelum" value={fmt(sc.range_before, 4)} /><Stat label="Min sesudah" value={sc.min_after} color={C.mint} /><Stat label="Max sesudah" value={sc.max_after} color={C.mint} /></div>
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard title="Sebelum scaling" subtitle="Skala log1p"><HistogramChart bins={sc.hist_before} height={220} color={C.rose} /></ChartCard>
          <ChartCard title="Sesudah Min-Max" subtitle="Rentang [0, 1]"><HistogramChart bins={sc.hist_after} height={220} color={C.mint} /></ChartCard></div>
        <BA before={s.preview_before} after={s.preview_after} cols={s.preview_cols} />
        <DataGrid data={p.scaling} columns={cols} filename="minmax_scaling" defaultPageSize={12} pageSizes={[12]} maxHeight={420} dense /></div>)
    }
    case 'prep':
      return (<div className="space-y-4"><div className="grid gap-3 sm:grid-cols-3"><Stat label="Matriks X" value={`${s.rows.toLocaleString()} × ${s.features}`} /><Stat label="Vektor y" value={`${s.rows.toLocaleString()} × 1`} /><Stat label="Fitur" value={s.features} /></div>
        <PreviewTable rows={s.preview_after} cols={s.preview_cols} title="Preview data siap model" tone="primary" /></div>)
    default: return <p className="text-sm text-muted">Tahap ini tidak menjalankan transformasi. {s.description}</p>
  }
}

export default function Preprocessing() {
  const d = useData().data!; const steps = d.preprocessing.steps
  const [open, setOpen] = useState<Record<string, boolean>>({ target: true })
  const allOpen = steps.every((s: any) => open[s.key])
  return (
    <div>
      <PageHeader title="Pre-processing Data" subtitle="Pipeline pre-processing dari data asli, klik setiap tahapan untuk melihat detail dan perbandingan sebelum dan sesudah."
        actions={<button className="btn" onClick={() => setOpen(allOpen ? {} : Object.fromEntries(steps.map((s: any) => [s.key, true])))}>{allOpen ? <ChevronsDownUp size={16} /> : <ChevronsUpDown size={16} />}{allOpen ? 'Tutup semua' : 'Buka semua'}</button>} />
      <div className="mb-6 overflow-x-auto pb-2">
        <div className="flex min-w-max items-center gap-1.5 rounded-3xl border border-line bg-surface p-3 shadow-card">
          <span className="rounded-full bg-soft px-3 py-1.5 text-xs font-bold">Dataset</span>
          {steps.map((s: any, i: number) => (<div key={s.key} className="flex items-center gap-1.5"><ArrowRight size={14} className="text-muted" />
            <button onClick={() => { setOpen((o) => ({ ...o, [s.key]: true })); document.getElementById(`step-${s.key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}
              className={cls('rounded-full px-3 py-1.5 text-xs font-bold transition hover:scale-105', s.status === 'skipped' ? 'bg-soft text-muted' : 'bg-primary/10 text-primary')}>{i + 1}. {s.title}</button></div>))}
        </div></div>

      <div className="relative space-y-3 pl-0 sm:pl-10">
        <div className="absolute bottom-6 left-[19px] top-6 hidden w-0.5 bg-gradient-to-b from-primary/50 via-violet/40 to-mint/50 sm:block" />
        <div className="card flex items-center gap-4 p-5 sm:ml-0"><div className="absolute -left-0 hidden h-10 w-10 place-items-center rounded-full bg-ink text-surface sm:grid"><Check size={18} /></div>
          <div className="flex-1"><p className="font-extrabold">Dataset Asli</p><p className="text-sm text-muted">Dry_Eye_Dataset.xlsx — data Analisis</p></div>
          <div className="hidden gap-2 sm:flex"><Badge tone="sky">{d.meta.total_rows.toLocaleString()} baris</Badge><Badge tone="violet">{d.meta.raw_columns} kolom</Badge></div></div>
        {steps.map((s: any, i: number) => {
          const isOpen = !!open[s.key]
          return (
            <motion.div key={s.key} id={`step-${s.key}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="relative scroll-mt-32">
              <div className={cls('absolute -left-10 top-4 hidden h-10 w-10 place-items-center rounded-full border-4 border-bg text-sm font-extrabold text-white sm:grid', s.status === 'skipped' ? 'bg-muted/50' : 'bg-gradient-to-br from-primary to-violet shadow-glow')}>{s.status === 'skipped' ? <Minus size={16} /> : i + 1}</div>
              <div className={cls('card overflow-hidden transition', isOpen && 'shadow-pill')}>
                <button onClick={() => setOpen((o) => ({ ...o, [s.key]: !o[s.key] }))} aria-expanded={isOpen} className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 text-left">
                  <div className="min-w-0 flex-1"><p className="font-extrabold">{s.title}</p><p className="line-clamp-2 text-sm text-muted">{s.description}</p></div>
                  <div className="flex flex-wrap items-center gap-2"><Badge tone={toneOf[s.status] as any} dot>{s.status === 'done' ? 'Selesai' : s.status === 'applied' ? 'Diterapkan' : 'Tidak digunakan'}</Badge>
                    <Badge tone="sky">{s.rows.toLocaleString()} baris</Badge><Badge tone="violet">{s.cols} kolom</Badge></div>
                  <ChevronDown size={18} className={cls('text-muted transition', isOpen && 'rotate-180')} />
                </button>
                <AnimatePresence initial={false}>{isOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="space-y-4 border-t border-line p-5">
                      {s.change && <div className="flex items-center gap-2 rounded-xl bg-soft/70 px-4 py-2.5 text-sm"><span className="font-bold text-primary">Perubahan data:</span><span className="text-muted">{s.change}</span></div>}
                      <Detail s={s} /></div></motion.div>)}</AnimatePresence>
              </div>
            </motion.div>)
        })}
      </div>
    </div>
  )
}
