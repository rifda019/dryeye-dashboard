import { useMemo } from 'react'
import { useData } from '../../context/DataContext'
import { DataGrid, GridCol } from '../../components/tables/DataGrid'
import { Card, SectionTitle } from '../../components/ui/Card'
import { ChartCard } from '../../components/charts/ChartParts'
import { BarsChart } from '../../components/charts/Charts'
import { SigBadge } from '../../components/ui/Badge'
import { Callout } from '../../components/ui/Misc'
import { C, pFmt } from '../../lib/format'

export default function Association() {
  const ch = useData().data!.chi_square
  const cols = useMemo<GridCol[]>(() => [
    { id: 'f1', header: 'Fitur 1', accessor: (r) => r.f1, render: (v) => <b>{v}</b> }, { id: 'f2', header: 'Fitur 2', accessor: (r) => r.f2, render: (v) => <b>{v}</b> },
    { id: 'chi', header: 'Chi-Square', accessor: (r) => r.chi2, numeric: true, render: (v) => v.toFixed(4) },
    { id: 'p', header: 'p-value', accessor: (r) => r.p, numeric: true, render: (v) => pFmt(v) },
    { id: 'v', header: "Cramér's V", accessor: (r) => r.cramers_v, numeric: true, render: (v) => v.toFixed(4) },
    { id: 's', header: 'Status', accessor: (r) => (r.significant ? 'Significant' : 'Not Significant'), render: (_v, r) => <SigBadge sig={r.significant} /> },
  ], [])
  const top = ch.target_ranking.map((r) => ({ feature: r.f1, v: r.cramers_v }))
  return (
    <div className="space-y-4">
      <ChartCard title="Asosiasi Fitur Kategorikal dengan Dry Eye Disease" subtitle="Cramér's V (0 = tidak ada asosiasi, 1 = asosiasi sempurna)">
        <BarsChart data={top} xKey="feature" series={[{ key: 'v', name: "Cramér's V", color: C.violet }]} horizontal height={420} yFmt={(v) => v.toFixed(3)} />
      </ChartCard>
      <Card>
        <SectionTitle title="Chi-Square & Cramér's V — seluruh pasangan" subtitle={`${ch.rows.length} pasangan fitur kategorikal · signifikan bila p < ${ch.alpha}`} />
        <DataGrid data={ch.rows} columns={cols} filename="chi_square_cramers_v" defaultPageSize={15} pageSizes={[10, 15, 50, 105]} maxHeight={500} initialSort={[{ id: 'p', desc: false }]} />
      </Card>
      <Callout tone="primary" title="Metode">Chi-square dihitung dari tabel kontingensi tanpa koreksi kontinuitas (scipy.stats.chi2_contingency, correction=False). Cramér's V = √(χ² / (n · min(r−1, c−1))).</Callout>
    </div>
  )
}
