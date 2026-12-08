import { useData } from '../../context/DataContext'
import { ChartCard } from '../../components/charts/ChartParts'
import { BarsChart, DonutChart } from '../../components/charts/Charts'
import { Stat, Callout } from '../../components/ui/Misc'
import { C } from '../../lib/format'

export default function TargetDist() {
  const m = useData().data!.meta
  const t = [{ name: 'Y · Dry Eye (+1)', value: m.target_y, color: C.pos }, { name: 'N · No Dry Eye (−1)', value: m.target_n, color: C.neg }]
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Distribusi Target (Donut)" subtitle="Dry Eye Disease"><DonutChart data={t} height={300} centerValue={m.total_rows.toLocaleString()} centerLabel="total sampel" /></ChartCard>
        <ChartCard title="Perbandingan Kelas (Bar)" subtitle="Jumlah sampel tiap kelas"><BarsChart data={t.map((x) => ({ name: x.name, jumlah: x.value }))} xKey="name" series={[{ key: 'jumlah', name: 'Sampel', color: C.primary }]} colorByPoint={[C.pos, C.neg]} labels height={300} /></ChartCard>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Sampel Y" value={m.target_y.toLocaleString()} color={C.pos} sub={`${((m.target_y / m.total_rows) * 100).toFixed(2)}%`} />
        <Stat label="Sampel N" value={m.target_n.toLocaleString()} color={C.neg} sub={`${((m.target_n / m.total_rows) * 100).toFixed(2)}%`} />
        <Stat label="Selisih kelas" value={(m.target_y - m.target_n).toLocaleString()} sub="Y − N" />
        <Stat label="Rasio Y : N" value={`${(m.target_y / m.target_n).toFixed(2)} : 1`} />
      </div>
      <Callout tone="amber" title="Dataset tidak seimbang">Kelas Y mendominasi. Model yang selalu menebak Y akan mencapai akurasi {((m.target_y / m.total_rows) * 100).toFixed(2)}% — sebab itu SMOTE dipakai saat training dan metrik precision/recall/specificity ditampilkan, bukan hanya akurasi.</Callout>
    </div>
  )
}
