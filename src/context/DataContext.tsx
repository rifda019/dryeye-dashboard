import { createContext, useCallback, useContext, useEffect, useRef, useState, ReactNode } from 'react'
import type { Analytics, Table } from '../lib/types'
import type { ModelFile } from '../lib/predict'

type Status = 'loading' | 'ready' | 'error'
interface Ctx {
  status: Status; error: string | null; data: Analytics | null; reload: () => void
  getRaw: () => Promise<Table>; getProcessed: () => Promise<Table>; getModel: () => Promise<ModelFile>
}
const DataCtx = createContext<Ctx>(null as any)
const base = import.meta.env.BASE_URL

async function getJSON<T>(name: string): Promise<T> {
  const res = await fetch(`${base}data/${name}`)
  if (!res.ok) throw new Error(`Gagal memuat ${name} (HTTP ${res.status}). Jalankan: python ml/run_pipeline.py`)
  return res.json()
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<Analytics | null>(null)
  const raw = useRef<Promise<Table> | null>(null)
  const proc = useRef<Promise<Table> | null>(null)
  const mdl = useRef<Promise<ModelFile> | null>(null)

  const load = useCallback(() => {
    setStatus('loading'); setError(null)
    getJSON<Analytics>('analytics.json').then((d) => { setData(d); setStatus('ready') })
      .catch((e) => { setError(String(e.message || e)); setStatus('error') })
  }, [])
  useEffect(load, [load])

  const getRaw = useCallback(() => (raw.current ??= getJSON<Table>('raw.json')), [])
  const getProcessed = useCallback(() => (proc.current ??= getJSON<Table>('processed.json')), [])
  const getModel = useCallback(() => (mdl.current ??= getJSON<ModelFile>('model.json')), [])
  return <DataCtx.Provider value={{ status, error, data, reload: load, getRaw, getProcessed, getModel }}>{children}</DataCtx.Provider>
}
export const useData = () => useContext(DataCtx)
