import { useMemo, useState } from 'react'
import { useData } from '../../context/DataContext'
import { DataGrid, GridCol } from '../../components/tables/DataGrid'
import { Card, SectionTitle } from '../../components/ui/Card'
import { ChartCard } from '../../components/charts/ChartParts'
import { BarsChart } from '../../components/charts/Charts'
import { Select } from '../../components/ui/Misc'
import { C, fmt } from '../../lib/format'

export default function Aggregation() {
  const a = useData().data!.aggregation
  const [metric, setMetric] = useState('average')
  const cols = useMemo<GridCol[]>(() => [
    { id: 'f', header: 'Feature', accessor: (r) => r.feature, render: (v) => <b>{v}</b> },
    { id: 'sum', header: 'SUM', accessor: (r) => r.sum, numeric: true, render: (v) => fmt(v, 2) },
    { id: 'count', header: 'COUNT', accessor: (r) => r.count, numeric: true, render: (v) => v.toLocaleString() },
    { id: 'avg', header: 'AVERAGE', accessor: (r) => r.average, numeric: true, render: (v) => fmt(v, 4) },
    { id: 'max', header: 'MAX', accessor: (r) => r.max, numeric: true, render: (v) => fmt(v, 2) },
    { id: 'min', header: 'MIN', accessor: (r) => r.min, numeric: true, render: (v) => fmt(v, 2) },
  ], [])
  return (
    <div className="space-y-4">
      <ChartCard title="Perbandingan Agregasi" subtitle="Pilih metrik agregasi untuk dibandingkan antar fitur numerik"
        actions={<Select value={metric} onChange={setMetric} options={[{ value: 'sum', label: 'SUM' }, { value: 'average', label: 'AVERAGE' }, { value: 'max', label: 'MAX' }, { value: 'min', label: 'MIN' }]} />}>
        <BarsChart data={a} xKey="feature" series={[{ key: metric, name: metric.toUpperCase(), color: C.sky }]} xAngle height={320} />
      </ChartCard>
      <Card><SectionTitle title="Agregasi Numerik" subtitle="SUM · COUNT · AVERAGE · MAX · MIN dari data asli (Blood pressure sudah dipisah menjadi Systolic & Diastolic)" />
        <DataGrid data={a} columns={cols} filename="numerical_aggregation" defaultPageSize={12} pageSizes={[12]} maxHeight={500} /></Card>
    </div>
  )
}
