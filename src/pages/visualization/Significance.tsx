import { useMemo, useState } from 'react'
import { useData } from '../../context/DataContext'
import { DataGrid, GridCol } from '../../components/tables/DataGrid'
import { Card, SectionTitle } from '../../components/ui/Card'
import { SigBadge } from '../../components/ui/Badge'
import { Stat, Toggle } from '../../components/ui/Misc'
import { pFmt } from '../../lib/format'

export default function Significance() {
  const c = useData().data!.correlation
  const [onlySig, setOnlySig] = useState(false)
  const rows = useMemo(() => c.significance.map((s) => ({ ...s, sig: s.pearson_p < c.alpha && s.spearman_p < c.alpha })), [c])
  const data = onlySig ? rows.filter((r) => r.sig) : rows
  const nSig = rows.filter((r) => r.sig).length
  const cols = useMemo<GridCol[]>(() => [
    { id: 'f1', header: 'Fitur 1', accessor: (r) => r.f1, render: (v) => <b>{v}</b> }, { id: 'f2', header: 'Fitur 2', accessor: (r) => r.f2, render: (v) => <b>{v}</b> },
    { id: 'pr', header: 'Pearson r', accessor: (r) => r.pearson_r, numeric: true, render: (v) => v.toFixed(4) },
    { id: 'pp', header: 'Pearson p-value', accessor: (r) => r.pearson_p, numeric: true, render: (v) => pFmt(v) },
    { id: 'sr', header: 'Spearman rho', accessor: (r) => r.spearman_rho, numeric: true, render: (v) => v.toFixed(4) },
    { id: 'sp', header: 'Spearman p-value', accessor: (r) => r.spearman_p, numeric: true, render: (v) => pFmt(v) },
    { id: 'st', header: 'Status', accessor: (r) => (r.sig ? 'Significant' : 'Not Significant'), render: (_v, r) => <SigBadge sig={r.sig} /> },
  ], [])
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-4">
        <Stat label="Pasangan fitur" value={rows.length} /><Stat label="Signifikan" value={nSig} color="#34D399" /><Stat label="Tidak Signifikan" value={rows.length - nSig} />
        <Stat label="Batas signifikansi" value={`p < ${c.alpha}`} />
      </div>
      <Card>
        <SectionTitle title="Uji Signifikansi Korelasi" subtitle="Status 'Significant' bila Pearson p-value DAN Spearman p-value keduanya < 0.05. Diurutkan bebas melalui header kolom."
          action={<Toggle checked={onlySig} onChange={setOnlySig} label="Hanya yang signifikan" />} />
        <DataGrid data={data} columns={cols} filename="correlation_significance" defaultPageSize={15} pageSizes={[10, 15, 50, 100]} maxHeight={520} columnFilters initialSort={[{ id: 'pp', desc: false }]} />
      </Card>
    </div>
  )
}
