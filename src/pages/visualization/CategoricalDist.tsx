import { useMemo, useState } from 'react'
import { useData } from '../../context/DataContext'
import { ChartCard } from '../../components/charts/ChartParts'
import { BarsChart, DonutChart } from '../../components/charts/Charts'
import { Select } from '../../components/ui/Misc'
import { Card, SectionTitle } from '../../components/ui/Card'
import { DataGrid, GridCol } from '../../components/tables/DataGrid'
import { C, pctRaw } from '../../lib/format'

export default function CategoricalDist() {
  const d = useData().data!
  const names = Object.keys(d.categorical_stats).filter((k) => k !== 'Target')
  const [f, setF] = useState(names[0])
  const vals = d.categorical_stats[f].values
  const colors = [C.primary, C.sky, C.mint, C.amber]
  const cols = useMemo<GridCol[]>(() => [
    { id: 'f', header: 'Feature', accessor: (r) => r.feature }, { id: 'v', header: 'Value', accessor: (r) => r.value },
    { id: 'c', header: 'Frequency', accessor: (r) => r.count, numeric: true, render: (v) => v.toLocaleString() },
    { id: 'p', header: 'Percentage', accessor: (r) => r.pct, numeric: true, render: (v) => pctRaw(v) },
  ], [])
  const all = Object.entries(d.categorical_stats).filter(([k]) => k !== 'Target').flatMap(([k, v]) => v.values.map((x) => ({ feature: k, value: x.value, count: x.count, pct: x.pct })))
  return (
    <div className="space-y-4">
      <Select label="Fitur" value={f} onChange={setF} options={names} />
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title={`Frekuensi ${f}`} subtitle="Bar chart"><BarsChart data={vals} xKey="value" series={[{ key: 'count', name: 'Frekuensi', color: C.primary }]} colorByPoint={vals.map((_, i) => colors[i % 4])} labels height={280} /></ChartCard>
        <ChartCard title="Persentase" subtitle="Donut chart"><DonutChart data={vals.map((v, i) => ({ name: v.value, value: v.count, color: colors[i % 4] }))} height={280} centerValue={String(vals.reduce((s, v) => s + v.count, 0).toLocaleString())} centerLabel="sampel" /></ChartCard>
      </div>
      <Card><SectionTitle title="Tabel Frekuensi" subtitle="Seluruh fitur kategorikal · frekuensi dan persentase" />
        <DataGrid data={all} columns={cols} filename="categorical_frequency" defaultPageSize={10} pageSizes={[10, 28]} maxHeight={420} /></Card>
    </div>
  )
}
