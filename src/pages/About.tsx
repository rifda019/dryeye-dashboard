import { Cpu, FileCode2, ShieldCheck, Terminal } from 'lucide-react'
import { useData } from '../context/DataContext'
import { PageHeader } from '../components/ui/PageHeader'
import { Card, SectionTitle } from '../components/ui/Card'
import { Accordion, Callout } from '../components/ui/Misc'
import { Badge } from '../components/ui/Badge'

export default function About() {
  const d = useData().data!; const m = d.model
  const cfg = [['Algoritma', `${m.algorithm} (${m.sklearn_algorithm})`], ['Weak learner', `${m.weak_learner}, max_depth = ${m.max_depth}`], ['n_estimators', m.n_estimators], ['learning_rate', m.learning_rate], ['random_state', m.random_state], ['Validasi', m.cv], ['Balancing', m.balancing], ['scikit-learn', m.sklearn_version], ['imbalanced-learn', m.imblearn_version], ['Dihasilkan', d.meta.generated_at]]
  return (
    <div>
      <PageHeader title="About System" subtitle="Metodologi, konfigurasi, dan transparansi hasil perhitungan" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><SectionTitle title="DryEye Analytics" subtitle="Machine Learning Research Dashboard" icon={<Cpu size={18} />} />
          <p className="text-sm leading-relaxed text-muted">Dashboard interaktif untuk menelusuri dataset Dry Eye Disease ({d.meta.total_rows.toLocaleString()} sampel, {d.meta.raw_columns} kolom), tahap preprocessing, analisis statistik, serta hasil klasifikasi AdaBoost dengan Decision Stump dan 5-Fold Cross Validation. Seluruh angka dihitung oleh skrip Python <code className="rounded bg-soft px-1">ml/run_pipeline.py</code> dari file Excel asli dan disimpan ke <code className="rounded bg-soft px-1">public/data/*.json</code>; frontend hanya membaca dan menampilkannya.</p>
          <div className="mt-4 flex flex-wrap gap-2"><Badge tone="primary">React + TypeScript</Badge><Badge tone="sky">Tailwind CSS</Badge><Badge tone="mint">Recharts</Badge><Badge tone="violet">Framer Motion</Badge><Badge tone="amber">TanStack Table</Badge><Badge tone="rose">scikit-learn</Badge></div></Card>
        <Card><SectionTitle title="Konfigurasi Model & Pipeline" icon={<FileCode2 size={18} />} />
          <dl className="space-y-1.5 text-sm">{cfg.map(([k, v]) => <div key={k as string} className="flex justify-between gap-4 rounded-xl bg-soft/60 px-4 py-2"><dt className="text-muted">{k}</dt><dd className="text-right font-bold">{String(v)}</dd></div>)}</dl></Card>
      </div>
      <h3 className="mb-3 mt-6 px-1 text-base font-extrabold">Metodologi</h3>
      <div className="space-y-3">
        <Accordion defaultOpen title="Alur preprocessing" subtitle="Dijalankan pada seluruh dataset sebelum model">
          <ol className="list-decimal space-y-1.5 pl-5 text-sm text-muted"><li>Target Y/N → +1/−1.</li><li>Blood pressure → Systolic &amp; Diastolic.</li><li>Fitur biner Y/N → 1/0; Gender M/F → 1/0.</li><li>Missing value: dicek (strategi median/modus bila ada; dataset ini tidak memiliki missing value).</li><li>Outlier: IQR 1.5× dengan clipping (tidak ada outlier pada dataset ini).</li><li>Log1p pada 12 fitur numerik, lalu Min-Max Scaling ke [0, 1].</li></ol></Accordion>
        <Accordion title="Evaluasi & pencegahan data leakage"><p className="text-sm leading-relaxed text-muted">Stratified 5-Fold (shuffle, random_state=42). Di setiap fold, SMOTE dan AdaBoost hanya melihat data training; data testing tidak di-oversample. Metrik gabungan dihitung dari prediksi out-of-fold seluruh {d.meta.total_rows.toLocaleString()} sampel. Catatan jujur: batas IQR, parameter log1p, dan Min-Max dihitung pada seluruh dataset (bukan per fold) — untuk model berbasis pohon pengaruhnya sangat kecil karena transformasi monoton dan tidak ada outlier.</p></Accordion>
        <Accordion title="Feature importance & decision stump"><p className="text-sm leading-relaxed text-muted">{d.feature_importance.config}</p></Accordion>
        <Accordion title="Statistik"><p className="text-sm leading-relaxed text-muted">Korelasi Pearson dan Spearman (scipy) pada fitur numerik, fitur biner ter-encode, dan target; signifikan bila p &lt; {d.correlation.alpha}. Asosiasi kategorikal dengan chi-square dan Cramér's V. Seluruh data dihitung dari file asli.</p></Accordion>
      </div>
      <Card className="mt-6"><SectionTitle title="Menjalankan ulang pipeline" icon={<Terminal size={18} />} />
        <pre className="overflow-auto rounded-2xl bg-ink p-4 text-xs leading-relaxed text-surface">{`pip install -r ml/requirements.txt\npython ml/run_pipeline.py   # menulis public/data/{raw,processed,analytics}.json\nnpm install\nnpm run dev`}</pre></Card>
      <div className="mt-4"><Callout tone="mint" title="Transparansi"><span className="flex items-center gap-2"><ShieldCheck size={16} />Tidak ada data dummy atau angka simulasi pada dashboard ini. Jika file hasil perhitungan hilang, dashboard menampilkan error state — bukan angka palsu.</span></Callout></div>
    </div>
  )
}
