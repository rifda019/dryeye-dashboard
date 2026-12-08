import { AlertTriangle, CheckCircle2, Columns3, Copy, Fingerprint, Hash, Percent, Rows3, Type } from 'lucide-react'
import { useData } from '../context/DataContext'
import { PageHeader } from '../components/ui/PageHeader'
import { KpiCard } from '../components/ui/Kpi'
import { ChartCard } from '../components/charts/ChartParts'
import { BarsChart, DonutChart } from '../components/charts/Charts'
import { DataGrid, GridCol } from '../components/tables/DataGrid'
import { Badge } from '../components/ui/Badge'
import { InsightCard, Stat } from '../components/ui/Misc'
import { Card, SectionTitle } from '../components/ui/Card'
import { C, pctRaw } from '../lib/format'
import { useMemo } from 'react'

export default function DataProfiling() {
  const d = useData().data!; const m = d.meta
  const p = d.profiling
  const cols = useMemo<GridCol[]>(() => [
    { id: 'feature', header: 'Feature Name', accessor: (r) => r.feature, render: (v, r) => <span className="font-bold">{v}{r.role === 'Target' && <Badge tone="rose" className="ml-2">Target</Badge>}</span> },
    { id: 'dtype', header: 'Data Type', accessor: (r) => r.dtype, render: (v) => <code className="rounded-md bg-soft px-2 py-0.5 text-xs">{v}</code> },
    { id: 'attr', header: 'Attribute Type', accessor: (r) => r.attribute_type, render: (v) => <Badge tone={v === 'Numerical' ? 'sky' : 'violet'}>{v}</Badge> },
    { id: 'unique', header: 'Unique Values', accessor: (r) => r.unique, numeric: true },
    { id: 'missing', header: 'Missing Values', accessor: (r) => r.missing, numeric: true },
    { id: 'mp', header: 'Missing %', accessor: (r) => r.missing_pct, numeric: true, render: (v) => pctRaw(v) },
    { id: 'status', header: 'Data Status', accessor: (r) => r.status, render: (v) => <Badge tone={v === 'Complete' ? 'mint' : 'amber'} dot>{v}</Badge> },
  ], [])
  const numRaw = p.filter((x) => x.attribute_type === 'Numerical').length
  const catRaw = p.length - numRaw
  const uniqueBars = [...p].sort((a, b) => b.unique - a.unique).map((x) => ({ feature: x.feature, unique: x.unique }))
  const lowCard = p.filter((x) => x.unique <= 2 && x.role !== 'Target').length
  const bp = p.find((x) => x.feature === 'Blood pressure')

  return (
    <div>
      <PageHeader title="Data Profiling" subtitle="Informasi dataset: struktur, tipe data, kualitas, dan kelengkapan data." />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <KpiCard index={0} label="Jumlah Baris" value={m.total_rows} icon={<Rows3 size={22} />} tone="primary" hint="Dimensi Dataset" />
        <KpiCard index={1} label="Jumlah Kolom" value={m.raw_columns} icon={<Columns3 size={22} />} tone="sky" hint={`${m.total_rows.toLocaleString()} × ${m.raw_columns}`} />
        <KpiCard index={2} label="Unique Rows" value={m.total_rows - m.duplicates} icon={<Fingerprint size={22} />} tone="mint" hint={`${m.duplicates} duplikat`} />
        <KpiCard index={3} label="Completeness" value={m.completeness} decimals={2} suffix="%" icon={<Percent size={22} />} tone="amber" hint={`${m.missing_values} missing value`} />
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <InsightCard tone="mint" icon={<CheckCircle2 size={20} />} title="Kualitas data">
          {m.missing_values === 0 ? 'Seluruh sel terisi tidak ditemukan missing value ' : `Ditemukan ${m.missing_values} missing value `}dan {m.duplicates} baris duplikat. Dataset siap diproses tanpa imputasi.</InsightCard>
        <InsightCard tone="primary" icon={<Type size={20} />} title="Komposisi tipe fitur">
          {numRaw} kolom bertipe numerik dan {catRaw} kolom object. {lowCard} fitur adalah biner (2 nilai unik){bp ? `; "Blood pressure" berformat teks "sistolik/diastolik" (${bp.unique} nilai unik) sehingga perlu dipisah.` : '.'}</InsightCard>
        <InsightCard tone="amber" icon={<AlertTriangle size={20} />} title="Ketidakseimbangan target">
          Kelas Y = {((m.target_y / m.total_rows) * 100).toFixed(1)}% dan N = {((m.target_n / m.total_rows) * 100).toFixed(1)}% (rasio {(m.target_y / m.target_n).toFixed(2)}:1). Penyeimbangan dengan SMOTE diterapkan pada data training.</InsightCard>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <ChartCard title="Distribusi Jenis Fitur" subtitle="Tipe atribut pada dataset"><DonutChart data={[{ name: 'Numerik', value: numRaw, color: C.sky }, { name: 'Kategorikal', value: catRaw, color: C.violet }]} centerValue={String(p.length)} centerLabel="kolom" height={240} /></ChartCard>
        <ChartCard title="Kelengkapan Dataset" subtitle="Data Terisi vs Data Missing"><DonutChart data={[{ name: 'Terisi', value: m.total_rows * m.raw_columns - m.missing_values, color: C.mint }, { name: 'Missing', value: Math.max(m.missing_values, 0.0001), color: C.rose }]} centerValue={`${m.completeness}%`} centerLabel="lengkap" height={240} /></ChartCard>
        <ChartCard title="Missing Values per Fitur" subtitle="Jumlah missing value tiap kolom">
          <BarsChart data={p.map((x) => ({ feature: x.feature, missing: x.missing }))} xKey="feature" series={[{ key: 'missing', name: 'Missing', color: C.rose }]} horizontal height={240} yDomain={[0, 5]} />
          <p className="text-center text-xs text-muted">{m.missing_values === 0 ? 'Semua kolom 0 missing value.' : ''}</p>
        </ChartCard>
      </div>

      <ChartCard className="mt-4" title="Distribusi Nilai Unik" subtitle="Jumlah nilai unik per fitur biner dan fitur kontinu memiliki banyak nilai unik.">
        <BarsChart data={uniqueBars} xKey="feature" series={[{ key: 'unique', name: 'Unique values', color: C.primary }]} xAngle height={330} labels />
      </ChartCard>

      <Card className="mt-4">
        <SectionTitle title="Tabel Profiling" subtitle="Cari, urutkan, dan ekspor tiap kolom" />
        <DataGrid data={p} columns={cols} filename="dry_eye_profiling" defaultPageSize={10} pageSizes={[10, 26]} maxHeight={560} />
      </Card>
    </div>
  )
}
