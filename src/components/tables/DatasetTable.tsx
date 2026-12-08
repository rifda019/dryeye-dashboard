import { useEffect, useMemo, useState } from 'react'
import { Database, Wand2 } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { DataGrid, GridCol } from './DataGrid'
import { Segmented } from '../ui/Tabs'
import { Badge, TargetBadge } from '../ui/Badge'
import { Modal } from '../ui/Modal'
import { Skeleton, ErrorState } from '../ui/Misc'
import type { Table } from '../../lib/types'

const NUM = new Set(['Age', 'Sleep duration', 'Sleep quality', 'Stress level', 'Heart rate', 'Daily steps', 'Physical activity', 'Height', 'Weight', 'Average screen time', 'Systolic', 'Diastolic'])

export function DatasetTable() {
  const { getRaw, getProcessed } = useData()
  const [mode, setMode] = useState<'raw' | 'processed'>('raw')
  const [tbl, setTbl] = useState<Table | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [targetF, setTargetF] = useState<'all' | 'pos' | 'neg'>('all')
  const [detail, setDetail] = useState<any | null>(null)

  useEffect(() => {
    setTbl(null); setErr(null)
    ;(mode === 'raw' ? getRaw() : getProcessed()).then(setTbl).catch((e) => setErr(String(e.message || e)))
  }, [mode, getRaw, getProcessed])

  const tIdx = tbl ? tbl.columns.indexOf('Dry Eye Disease') : -1
  const records = useMemo(() => {
    if (!tbl) return []
    return tbl.rows.map((r, i) => { const o: any = { __id: i + 1 }; tbl.columns.forEach((c, j) => (o[c] = r[j])); return o })
  }, [tbl])
  const filtered = useMemo(() => {
    if (targetF === 'all') return records
    const pos = (v: any) => v === 'Y' || v === 1
    return records.filter((r) => (targetF === 'pos') === pos(r['Dry Eye Disease']))
  }, [records, targetF])

  const cols = useMemo<GridCol[]>(() => {
    if (!tbl) return []
    return [{ id: '__id', header: '#', accessor: (r) => r.__id, numeric: true },
      ...tbl.columns.map<GridCol>((c) => ({
        id: c, header: c, accessor: (r) => r[c], numeric: typeof tbl.rows[0][tbl.columns.indexOf(c)] === 'number' && c !== 'Dry Eye Disease',
        render: c === 'Dry Eye Disease' ? (v) => <TargetBadge v={v} /> : mode === 'processed' && NUM.has(c) ? (v) => (+v).toFixed(4) : undefined,
      }))]
  }, [tbl, mode])

  if (err) return <ErrorState message={err} />
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented value={mode} onChange={(v) => { setMode(v as any); setTargetF('all') }} options={[{ id: 'raw', label: <span className="flex items-center gap-1.5"><Database size={13} />Dataset Asli</span> }, { id: 'processed', label: <span className="flex items-center gap-1.5"><Wand2 size={13} />Hasil Preprocessing</span> }]} />
        <Segmented value={targetF} onChange={(v) => setTargetF(v as any)} options={[{ id: 'all', label: 'Semua target' }, { id: 'pos', label: 'Y / +1 (Dry Eye)' }, { id: 'neg', label: 'N / −1 (No Dry Eye)' }]} />
        {tbl && <><Badge tone="primary">{tbl.rows.length.toLocaleString()} baris</Badge><Badge tone="sky">{tbl.columns.length} kolom</Badge></>}
        {mode === 'processed' && <Badge tone="amber">Fitur numerik: log1p + Min-Max · Y/N→1/0 · target ±1</Badge>}
      </div>
      {!tbl ? <Skeleton className="h-[520px]" /> : (
        <DataGrid key={mode} data={filtered} columns={cols} filename={mode === 'raw' ? 'dry_eye_dataset_raw' : 'dry_eye_dataset_preprocessed'} selectable columnFilters
          onRowClick={setDetail} maxHeight={560} exportSheet={mode} />
      )}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Detail baris #${detail?.__id ?? ''}`} wide
        footer={<button className="btn" onClick={() => setDetail(null)}>Tutup</button>}>
        {detail && <div className="grid gap-2 sm:grid-cols-2">
          {tbl!.columns.map((c) => (
            <div key={c} className="flex items-center justify-between rounded-xl bg-soft/60 px-3.5 py-2.5 text-sm">
              <span className="text-muted">{c}</span>
              <span className="font-bold">{c === 'Dry Eye Disease' ? <TargetBadge v={detail[c]} /> : typeof detail[c] === 'number' && !Number.isInteger(detail[c]) ? detail[c].toFixed(4) : String(detail[c])}</span>
            </div>))}
        </div>}
      </Modal>
    </div>
  )
}
