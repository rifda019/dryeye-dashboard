import { createContext, useCallback, useContext, useState, ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react'

type Kind = 'success' | 'error' | 'info'
interface Toast { id: number; kind: Kind; title: string; msg?: string }
const Ctx = createContext<(t: Omit<Toast, 'id' | 'kind'> & { kind?: Kind }) => void>(() => {})
let n = 0
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([])
  const push = useCallback((t: Omit<Toast, 'id' | 'kind'> & { kind?: Kind }) => {
    const id = ++n
    setItems((s) => [...s, { id, kind: t.kind ?? 'success', title: t.title, msg: t.msg }])
    setTimeout(() => setItems((s) => s.filter((x) => x.id !== id)), 3800)
  }, [])
  const icon = { success: <CheckCircle2 className="text-mint" size={20} />, error: <AlertTriangle className="text-rose" size={20} />, info: <Info className="text-sky" size={20} /> }
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-24 right-4 z-[90] flex w-[min(92vw,360px)] flex-col gap-2 md:bottom-6">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div key={t.id} layout initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 40 }}
              className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-line bg-surface p-3.5 shadow-pill">
              {icon[t.kind]}
              <div className="min-w-0 flex-1"><p className="text-sm font-bold">{t.title}</p>{t.msg && <p className="text-xs text-muted">{t.msg}</p>}</div>
              <button onClick={() => setItems((s) => s.filter((x) => x.id !== t.id))} className="text-muted hover:text-ink" aria-label="Tutup"><X size={16} /></button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  )
}
export const useToast = () => useContext(Ctx)
