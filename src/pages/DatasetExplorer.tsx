import { PageHeader } from '../components/ui/PageHeader'
import { DatasetTable } from '../components/tables/DatasetTable'
import { Card } from '../components/ui/Card'
import { useData } from '../context/DataContext'
import { Badge } from '../components/ui/Badge'

export default function DatasetExplorer() {
  const { data } = useData(); const m = data!.meta
  return (
    <div>
      <PageHeader title="Eksplorasi Dataset" subtitle="Telusuri dataset asli dan hasil preprocessing: cari, urutkan, filter kolom, pilih baris, dan unduh."
        badge={<Badge tone="sky" dot>{m.total_rows.toLocaleString()} baris · {m.raw_columns} kolom (asli) · {m.processed_columns + 1} kolom (preprocessed + fold)</Badge>} />
      <Card><DatasetTable /></Card>
      <p className="mt-3 px-1 text-xs text-muted">Tips: klik baris untuk melihat detail · pada Filter kolom gunakan operator angka seperti <code className="rounded bg-soft px-1">&gt;30</code>, <code className="rounded bg-soft px-1">&lt;=5</code>, atau rentang <code className="rounded bg-soft px-1">20-40</code>. Dataset asli tidak diubah; tampilan "Hasil Preprocessing" memuat data setelah pipeline Python (kolom <i>cv_test_fold</i> menunjukkan fold tempat baris menjadi data testing).</p>
    </div>
  )
}
