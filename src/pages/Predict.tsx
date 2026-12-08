import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Dices, Eye, RotateCcw, Stethoscope, Trash2, Zap } from 'lucide-react'
import { useData } from '../context/DataContext'
import { useToast } from '../context/ToastContext'
import { PageHeader } from '../components/ui/PageHeader'
import { Card, SectionTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Callout, EmptyState, ErrorState, Skeleton, Stat, Toggle } from '../components/ui/Misc'
import { Modal } from '../components/ui/Modal'
import { ChartCard } from '../components/charts/ChartParts'
import { BarsChart } from '../components/charts/Charts'
import { DataGrid, GridCol } from '../components/tables/DataGrid'
import { predict, preprocess, ModelFile, Prediction, RawInput } from '../lib/predict'
import { C, cls, pct } from '../lib/format'

const NUM_FIELDS: { key: string; label: string; unit?: string; step?: number; group: string }[] = [
  { key: 'Age', label: 'Usia', unit: 'tahun', group: 'Demografi' }, { key: 'Height', label: 'Tinggi badan', unit: 'cm', group: 'Demografi' }, { key: 'Weight', label: 'Berat badan', unit: 'kg', group: 'Demografi' },
  { key: 'Sleep duration', label: 'Durasi tidur', unit: 'jam', step: 0.1, group: 'Tidur & Stres' }, { key: 'Sleep quality', label: 'Kualitas tidur (1–5)', group: 'Tidur & Stres' }, { key: 'Stress level', label: 'Tingkat stres (1–5)', group: 'Tidur & Stres' },
  { key: 'Systolic', label: 'Tekanan darah sistolik', unit: 'mmHg', group: 'Kardiovaskular & Aktivitas' }, { key: 'Diastolic', label: 'Tekanan darah diastolik', unit: 'mmHg', group: 'Kardiovaskular & Aktivitas' },
  { key: 'Heart rate', label: 'Detak jantung', unit: 'bpm', group: 'Kardiovaskular & Aktivitas' }, { key: 'Daily steps', label: 'Langkah harian', unit: 'langkah', step: 100, group: 'Kardiovaskular & Aktivitas' },
  { key: 'Physical activity', label: 'Aktivitas fisik', unit: 'menit', group: 'Kardiovaskular & Aktivitas' }, { key: 'Average screen time', label: 'Rata-rata waktu layar', unit: 'jam', step: 0.1, group: 'Penggunaan Layar' },
]
const YN_GROUPS: { title: string; items: { key: string; label: string }[] }[] = [
  { title: 'Gangguan Tidur', items: [{ key: 'Sleep disorder', label: 'Gangguan tidur' }, { key: 'Wake up during night', label: 'Terbangun di malam hari' }, { key: 'Feel sleepy during day', label: 'Mengantuk di siang hari' }] },
  { title: 'Gaya Hidup', items: [{ key: 'Caffeine consumption', label: 'Konsumsi kafein' }, { key: 'Alcohol consumption', label: 'Konsumsi alkohol' }, { key: 'Smoking', label: 'Merokok' }] },
  { title: 'Kondisi Medis', items: [{ key: 'Medical issue', label: 'Masalah medis' }, { key: 'Ongoing medication', label: 'Sedang minum obat' }] },
  { title: 'Layar & Gejala Mata', items: [{ key: 'Smart device before bed', label: 'Gawai sebelum tidur' }, { key: 'Blue-light filter', label: 'Filter cahaya biru' }, { key: 'Discomfort Eye-strain', label: 'Mata tegang / tidak nyaman' }, { key: 'Redness in eye', label: 'Mata merah' }, { key: 'Itchiness/Irritation in eye', label: 'Mata gatal / iritasi' }] },
]
const YN_KEYS = YN_GROUPS.flatMap((g) => g.items.map((i) => i.key))

function Gauge({ p }: { p: number }) {
  const a = Math.PI * (1 - p)
  const x = 100 + 80 * Math.cos(a), y = 100 - 80 * Math.sin(a)
  return (
    <svg viewBox="0 0 200 118" className="mx-auto w-full max-w-[280px]" role="img" aria-label={`Probabilitas Dry Eye ${(p * 100).toFixed(1)}%`}>
      <defs><linearGradient id="gg" x1="0" x2="1"><stop offset="0" stopColor={C.mint} /><stop offset="0.5" stopColor={C.amber} /><stop offset="1" stopColor={C.rose} /></linearGradient></defs>
      <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="rgb(var(--soft))" strokeWidth="16" strokeLinecap="round" />
      <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="url(#gg)" strokeWidth="16" strokeLinecap="round" opacity="0.9" />
      
      <motion.circle initial={{ cx: 20, cy: 100 }} animate={{ cx: x, cy: y }} transition={{ type: 'spring', stiffness: 80, damping: 14 }} r="10" fill="rgb(var(--surface))" stroke="rgb(var(--ink))" strokeWidth="4" />
      <text x="100" y="92" textAnchor="middle" fontSize="30" fontWeight="800" fill="rgb(var(--ink))">{(p * 100).toFixed(1)}%</text>
      <text x="100" y="110" textAnchor="middle" fontSize="10" fill="rgb(var(--muted))">probabilitas Dry Eye</text>
    </svg>
  )
}

export default function Predict() {
  const { data, getModel, getRaw } = useData(); const d = data!
  const toast = useToast()
  const [model, setModel] = useState<ModelFile | null>(null); const [err, setErr] = useState<string | null>(null)
  const defaults = useMemo<RawInput>(() => {
    const o: RawInput = { Gender: 'F' }
    NUM_FIELDS.forEach((f) => (o[f.key] = Math.round(d.numeric_stats[f.key].median * 10) / 10))
    YN_KEYS.forEach((k) => (o[k] = 'N')); return o
  }, [d])
  const [form, setForm] = useState<RawInput>(defaults)
  const [res, setRes] = useState<Prediction | null>(null)
  const [truth, setTruth] = useState<string | null>(null)
  const [live, setLive] = useState(false)
  const [history, setHistory] = useState<any[]>([])
  const [confirm, setConfirm] = useState(false)

  useEffect(() => { getModel().then(setModel).catch((e) => setErr(String(e.message || e))) }, [getModel])

  const errors = useMemo(() => {
    const e: Record<string, string> = {}
    NUM_FIELDS.forEach((f) => {
      const v = form[f.key], s = d.numeric_stats[f.key]
      if (v === '' || v === undefined || Number.isNaN(Number(v))) e[f.key] = 'Wajib diisi dengan angka'
      else if (Number(v) < s.min || Number(v) > s.max) e[f.key] = `Di luar rentang data latih (${s.min}–${s.max})`
    })
    return e
  }, [form, d])
  const valid = Object.keys(errors).length === 0

  const run = useCallback(() => {
    if (!model || !valid) { if (!valid) toast({ kind: 'error', title: 'Input belum valid', msg: 'Periksa isian yang bertanda merah.' }); return }
    const r = predict(model, preprocess(model, form)); setRes(r)
    setHistory((h) => [{ no: h.length + 1, time: new Date().toLocaleTimeString('id-ID'), ...form, result: r.label === 1 ? 'Dry Eye (+1)' : 'No Dry Eye (−1)', prob: +(r.probPos * 100).toFixed(2), conf: +(r.confidence * 100).toFixed(2) }, ...h])
    toast({ title: 'Prediksi selesai', msg: `${r.label === 1 ? 'Dry Eye' : 'No Dry Eye'} · P(Dry Eye) ${(r.probPos * 100).toFixed(1)}%` })
  }, [model, valid, form, toast])

  // mode prediksi otomatis (tidak mencatat riwayat)
  useEffect(() => { if (live && model && valid) setRes(predict(model, preprocess(model, form))) }, [live, form, model, valid])

  const set = (k: string, v: number | string) => { setForm((f) => ({ ...f, [k]: v })); setTruth(null) }
  const fillSample = async () => {
    try {
      const raw = await getRaw(); const row = raw.rows[Math.floor(Math.random() * raw.rows.length)]
      const o: RawInput = {}; raw.columns.forEach((c, j) => (o[c] = row[j]))
      const [s, dd] = String(o['Blood pressure']).split('/'); o.Systolic = +s; o.Diastolic = +dd
      const t = String(o['Dry Eye Disease']); delete o['Blood pressure']; delete o['Dry Eye Disease']
      setForm(o); setTruth(t); setRes(null); toast({ kind: 'info', title: 'Contoh data dimuat', msg: 'Satu baris acak dari dataset asli. Label aslinya akan ditampilkan setelah prediksi.' })
    } catch (e: any) { toast({ kind: 'error', title: 'Gagal memuat contoh', msg: String(e.message) }) }
  }
  const reset = () => { setForm(defaults); setRes(null); setTruth(null) }
  const bmi = Number(form.Weight) / Math.pow(Number(form.Height) / 100, 2)

  const histCols: GridCol[] = useMemo(() => [{ id: 'no', header: '#', accessor: (r) => r.no, numeric: true }, { id: 't', header: 'Waktu', accessor: (r) => r.time },
    { id: 'res', header: 'Hasil', accessor: (r) => r.result, render: (v) => <Badge tone={String(v).startsWith('Dry') ? 'rose' : 'mint'} dot>{v}</Badge> },
    { id: 'p', header: 'P(Dry Eye) %', accessor: (r) => r.prob, numeric: true }, { id: 'c', header: 'Confidence %', accessor: (r) => r.conf, numeric: true },
    ...['Gender', 'Age', ...NUM_FIELDS.slice(1).map((f) => f.key), ...YN_KEYS].map<GridCol>((k) => ({ id: k, header: k, accessor: (r) => r[k], hidden: true }))], [])

  if (err) return <ErrorState message={err} />
  if (!model) return <div className="grid gap-4 lg:grid-cols-3"><Skeleton className="h-[600px] lg:col-span-2" /><Skeleton className="h-[400px]" /></div>
  const cv = d.cv.summary
  const contrib = res ? res.contributions.slice(0, 8).map((c) => ({ feature: c.feature, score: +(c.score * 100).toFixed(2) })) : []

  const NumField = ({ f }: { f: typeof NUM_FIELDS[number] }) => {
    const s = d.numeric_stats[f.key]; const e = errors[f.key]; const step = f.step ?? 1
    return (
      <div>
        <div className="mb-1 flex items-baseline justify-between"><label htmlFor={f.key} className="text-sm font-semibold">{f.label}</label><span className="text-[11px] text-muted">{s.min}–{s.max}{f.unit ? ` ${f.unit}` : ''}</span></div>
        <input id={f.key} type="number" inputMode="decimal" min={s.min} max={s.max} step={step} value={form[f.key] as any} onChange={(ev) => set(f.key, ev.target.value === '' ? '' : Number(ev.target.value))}
          className={cls('input', e && 'border-rose ring-4 ring-rose/10')} aria-invalid={!!e} aria-describedby={e ? `${f.key}-err` : undefined} />
        <input type="range" min={s.min} max={s.max} step={step} value={Number(form[f.key]) || s.min} onChange={(ev) => set(f.key, Number(ev.target.value))} className="mt-2 h-1.5 w-full accent-primary" aria-label={`Slider ${f.label}`} />
        {e && <p id={`${f.key}-err`} className="mt-1 text-xs font-semibold text-rose">{e}</p>}
      </div>)
  }
  const groups = [...new Set(NUM_FIELDS.map((f) => f.group))]

  return (
    <div>
      <PageHeader title="Prediksi Dry Eye Disease" subtitle="Masukkan data untuk memprediksi Dry Eye Disease menggunakan model AdaBoost + Decision Stump hasil pelatihan."
        badge={<Badge tone="rose" dot>Uji Coba Prediksi Dry Eye Disease</Badge>}
        actions={<><button className="btn" onClick={fillSample}><Dices size={16} />Isi contoh dari dataset</button><button className="btn" onClick={reset}><RotateCcw size={16} />Reset</button></>} />

      <div className="grid items-start gap-5 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          <Card>
            <SectionTitle title="Demografi" icon={<Stethoscope size={18} />} />
            <div className="mb-4"><p className="mb-1.5 text-sm font-semibold">Jenis kelamin</p>
              <div className="inline-flex rounded-xl border border-line bg-soft p-1">{[['F', 'Perempuan (F)'], ['M', 'Laki-laki (M)']].map(([v, l]) => (
                <button key={v} onClick={() => set('Gender', v)} aria-pressed={form.Gender === v} className={cls('rounded-lg px-4 py-1.5 text-sm font-bold transition', form.Gender === v ? 'bg-surface text-primary shadow-card' : 'text-muted')}>{l}</button>))}</div></div>
            <div className="grid gap-4 sm:grid-cols-3">{NUM_FIELDS.filter((f) => f.group === 'Demografi').map((f) => <NumField key={f.key} f={f} />)}</div>
          </Card>
          {groups.slice(1).map((g) => (
            <Card key={g}><SectionTitle title={g} /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{NUM_FIELDS.filter((f) => f.group === g).map((f) => <NumField key={f.key} f={f} />)}</div></Card>))}
          <Card>
            <SectionTitle title="Kebiasaan, Kondisi & Gejala" subtitle="Pilih Ya / Tidak" />
            <div className="grid gap-5 md:grid-cols-2">
              {YN_GROUPS.map((g) => (
                <div key={g.title}><p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{g.title}</p>
                  <div className="space-y-2">{g.items.map((it) => (
                    <div key={it.key} className="flex items-center justify-between gap-3 rounded-xl bg-soft/60 px-3.5 py-2"><span className="text-sm font-semibold">{it.label}</span>
                      <div className="inline-flex shrink-0 rounded-lg border border-line bg-surface p-0.5">{[['Y', 'Ya'], ['N', 'Tidak']].map(([v, l]) => (
                        <button key={v} onClick={() => set(it.key, v)} aria-pressed={form[it.key] === v} className={cls('rounded-md px-3 py-1 text-xs font-bold transition', form[it.key] === v ? (v === 'Y' ? 'bg-primary text-white' : 'bg-line text-ink') : 'text-muted')}>{l}</button>))}</div></div>))}</div></div>))}
            </div>
          </Card>
        </div>

        <div className="space-y-4 lg:sticky lg:top-28 lg:col-span-2">
          <Card className="overflow-hidden">
            <button onClick={run} disabled={!model} className="btn btn-primary mb-3 w-full py-3 text-base"><Eye size={18} />Prediksi sekarang</button>
            <div className="mb-4 flex justify-center"><Toggle checked={live} onChange={setLive} label="Prediksi otomatis saat input berubah" /></div>
            {!res ? <EmptyState title="Belum ada prediksi" hint={valid ? 'Isi data lalu tekan “Prediksi sekarang”, atau muat contoh dari dataset.' : 'Perbaiki isian bertanda merah terlebih dahulu.'} icon={<Zap size={22} />} /> : (
              <motion.div key={res.probPos} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} aria-live="polite">
                <Gauge p={res.probPos} />
                <div className={cls('mx-auto mt-1 w-fit rounded-2xl px-5 py-2 text-center text-lg font-extrabold', res.label === 1 ? 'bg-rose/15 text-pink-600 dark:text-rose' : 'bg-mint/15 text-emerald-600 dark:text-mint')}>
                  {res.label === 1 ? 'Prediksi: Dry Eye (Y / +1)' : 'Prediksi: No Dry Eye (N / −1)'}</div>
                <div className="mt-4 grid grid-cols-2 gap-3"><Stat label="P(Dry Eye)" value={pct(res.probPos, 1)} color={C.rose} /><Stat label="P(No Dry Eye)" value={pct(res.probNeg, 1)} color={C.mint} />
                  <Stat label="Confidence" value={pct(res.confidence, 1)} /><Stat label="Suara stump" value={<span className="text-base">{res.votesPos} Y · {res.votesNeg} N</span>} sub={`dari ${model.stumps.length} stump`} /></div>
                {truth && <p className="mt-3 rounded-xl bg-soft px-3 py-2 text-center text-xs">Label asli baris contoh: <b>{truth === 'Y' ? 'Dry Eye (Y)' : 'No Dry Eye (N)'}</b> — prediksi {((truth === 'Y') === (res.label === 1)) ? <b className="text-mint">sesuai</b> : <b className="text-rose">tidak sesuai</b>}</p>}
              </motion.div>)}
          </Card>

          {res && <ChartCard title="Kontribusi Fitur pada Prediksi" subtitle="Skor total stump per fitur (+ condong Dry Eye, − condong No Dry Eye), dalam % dari total bobot α">
            <BarsChart data={contrib} xKey="feature" horizontal height={contrib.length * 34 + 30} series={[{ key: 'score', name: 'Kontribusi (%)', color: C.primary }]} colorByPoint={contrib.map((c) => (c.score >= 0 ? C.rose : C.mint))} yFmt={(v) => `${v}%`} legend={false} />
          </ChartCard>}

          <Callout tone="amber" title="Keterbatasan model">
            <div className="flex gap-2"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber" /><span>Akurasi 5-Fold model ini hanya <b>{pct(cv.mean_accuracy, 1)}</b>, di bawah baseline kelas mayoritas ({pct(cv.baseline_majority, 1)}). Hasil prediksi <b>tidak boleh</b> dipakai untuk diagnosis. Prediksi ini hanya digunakan untuk uji coba.</span></div></Callout>
        </div>
      </div>

      <Card className="mt-5">
        <SectionTitle title="Riwayat Prediksi (sesi ini)"
          action={history.length > 0 && <button className="btn" onClick={() => setConfirm(true)}><Trash2 size={15} />Hapus riwayat</button>} />
        {history.length === 0 ? <EmptyState title="Belum ada riwayat" hint="Setiap kali menekan “Prediksi sekarang”, hasilnya dicatat di sini dan dapat diekspor." />
          : <DataGrid data={history} columns={histCols} filename="dry_eye_prediction_history" pageSizes={[5, 10, 25]} defaultPageSize={5} maxHeight={360} dense />}
      </Card>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Hapus riwayat prediksi?" footer={<><button className="btn" onClick={() => setConfirm(false)}>Batal</button><button className="btn btn-primary" onClick={() => { setHistory([]); setConfirm(false); toast({ title: 'Riwayat dihapus' }) }}>Hapus</button></>}>
        <p className="text-sm text-muted">{history.length} catatan prediksi akan dihapus dari sesi ini. Tindakan ini tidak dapat dibatalkan.</p></Modal>
    </div>
  )
}
