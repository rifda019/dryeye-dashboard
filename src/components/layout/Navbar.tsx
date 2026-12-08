import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, ChevronRight, Eye, Moon, Search, Sun, User, CheckCircle2, CornerDownLeft, Download, Info } from 'lucide-react'
import { NAV } from '../../lib/nav'
import { useData } from '../../context/DataContext'
import { useTheme } from '../../context/ThemeContext'
import { Modal } from '../ui/Modal'
import { downloadJSON } from '../../lib/export'
import { useToast } from '../../context/ToastContext'
import { cls, pct } from '../../lib/format'

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <div className="relative grid shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary via-violet to-sky text-white shadow-glow" style={{ width: size, height: size }}>
      <Eye size={size * 0.55} strokeWidth={2.4} />
      <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-surface bg-mint" />
    </div>
  )
}

export function Navbar() {
  const loc = useLocation(); const nav = useNavigate()
  const { status, data } = useData()
  const { dark, toggle } = useTheme()
  const toast = useToast()
  const [scrolled, setScrolled] = useState(false)
  const [panel, setPanel] = useState<null | 'bell' | 'user'>(null)
  const [search, setSearch] = useState(false)
  const [q, setQ] = useState('')
  const current = NAV.find((n) => n.path === loc.pathname) ?? NAV[0]

  useEffect(() => { const f = () => setScrolled(window.scrollY > 8); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f) }, [])
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch(true) } }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  }, [])
  useEffect(() => setPanel(null), [loc.pathname])

  const results = useMemo(() => NAV.filter((n) => (n.label + n.subtitle).toLowerCase().includes(q.toLowerCase())), [q])
  const go = (p: string) => { nav(p); setSearch(false); setQ('') }
  const notes = data ? [
    { t: 'Dataset berhasil dimuat', d: `${data.meta.total_rows.toLocaleString()} baris · ${data.meta.raw_columns} kolom`, ok: true },
    { t: 'Pipeline ML selesai', d: `AdaBoost 5-Fold · rata-rata akurasi ${pct(data.cv.summary.mean_accuracy)}`, ok: true },
    { t: 'Dihasilkan', d: data.meta.generated_at, ok: false },
  ] : []

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-4 sm:px-6">
        <motion.nav initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 22 }}
          className={cls('pointer-events-auto flex w-full max-w-6xl items-center gap-2 rounded-full border border-white/60 bg-surface/70 px-2.5 py-2 backdrop-blur-xl transition-all duration-300 dark:border-white/10 sm:gap-3 sm:px-3',
            scrolled ? 'shadow-pill' : 'shadow-card')}>
          <Link to="/" className="group flex min-w-0 items-center gap-3 rounded-full pr-3" aria-label="DryEye Analytics - Beranda">
            <Logo size={40} />
            <div className="hidden min-w-0 leading-tight sm:block">
              <p className="truncate text-[15px] font-extrabold tracking-tight">Dry Eye Disease Analytics</p>
              <p className="truncate text-[11px] font-medium text-muted">Machine Learning Research Dashboard</p>
            </div>
          </Link>

          <div className="mx-auto hidden min-w-0 items-center gap-1.5 rounded-full bg-soft/80 px-4 py-2 text-sm md:flex">
            <AnimatePresence mode="wait">
              <motion.span key={current.path} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}
                className="flex items-center gap-2 truncate font-bold">
                <span className="h-2 w-2 rounded-full" style={{ background: current.color, boxShadow: `0 0 0 4px ${current.color}22` }} />{current.label}
              </motion.span>
            </AnimatePresence>
          </div>
          <div className="mx-auto min-w-0 truncate rounded-full bg-soft/80 px-3 py-1.5 text-sm font-bold md:hidden"><span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ background: current.color }} />{current.short}</div>

          <div className="flex shrink-0 items-center gap-1">
            <button onClick={() => setSearch(true)} className="hidden items-center gap-2 rounded-full px-3 py-2 text-sm text-muted transition hover:bg-soft hover:text-ink lg:flex" aria-label="Cari halaman">
              <Search size={16} />Cari<kbd className="rounded-md border border-line px-1.5 text-[10px] font-bold">Ctrl K</kbd></button>
            <button onClick={() => setSearch(true)} className="grid h-10 w-10 place-items-center rounded-full text-muted transition hover:bg-soft hover:text-ink lg:hidden" aria-label="Cari halaman"><Search size={18} /></button>

            <button onClick={toggle} className="grid h-10 w-10 place-items-center rounded-full text-muted transition hover:bg-soft hover:text-ink" aria-label="Ganti tema">
              <AnimatePresence mode="wait" initial={false}><motion.span key={dark ? 'd' : 'l'} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.18 }}>{dark ? <Sun size={18} /> : <Moon size={18} />}</motion.span></AnimatePresence>
            </button>

            {/* <div className="relative">
              <button onClick={() => setPanel(panel === 'bell' ? null : 'bell')} className="relative grid h-10 w-10 place-items-center rounded-full text-muted transition hover:bg-soft hover:text-ink" aria-label="Notifikasi">
                <Bell size={18} />{notes.length > 0 && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose ring-2 ring-surface" />}
              </button>
              <Pop open={panel === 'bell'} onClose={() => setPanel(null)}>
                <p className="px-3 pb-2 pt-1 text-xs font-bold uppercase tracking-wider text-muted">Status sistem</p>
                {notes.length === 0 && <p className="px-3 py-3 text-sm text-muted">Belum ada notifikasi.</p>}
                {notes.map((n, i) => <div key={i} className="flex gap-3 rounded-xl px-3 py-2.5 hover:bg-soft">
                  {n.ok ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-mint" /> : <Info size={18} className="mt-0.5 shrink-0 text-sky" />}
                  <div><p className="text-sm font-bold">{n.t}</p><p className="text-xs text-muted">{n.d}</p></div></div>)}
              </Pop>
            </div> */}

            <div className="relative">
              <button onClick={() => setPanel(panel === 'user' ? null : 'user')} className="ml-0.5 grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-rose to-violet text-white shadow-md transition hover:scale-105" aria-label="Profil"><User size={18} /></button>
              <Pop open={panel === 'user'} onClose={() => setPanel(null)}>
                <div className="px-3 pb-2 pt-1"><p className="text-sm font-extrabold">Rifda Nahariyah Ramadhani</p><p className="text-xs text-muted">Dry Eye Disease</p></div>
                {/* <button className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-soft" onClick={() => { if (data) { downloadJSON(data, 'dryeye_analytics_results.json'); toast({ title: 'Hasil analisis diunduh', msg: 'dryeye_analytics_results.json' }) } setPanel(null) }}><Download size={16} />Unduh seluruh hasil (JSON)</button>
                <button className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-soft" onClick={() => { nav('/about'); setPanel(null) }}><Info size={16} />Tentang sistem</button> */}
              </Pop>
            </div>
          </div>
        </motion.nav>
      </header>

      <Modal open={search} onClose={() => setSearch(false)} title="Cari halaman">
        <input autoFocus className="input mb-3" placeholder="Ketik nama halaman…" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && results[0] && go(results[0].path)} />
        <div className="space-y-1">
          {results.map((n, i) => (
            <button key={n.path} onClick={() => go(n.path)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-soft">
              <span className="grid h-9 w-9 place-items-center rounded-xl text-white" style={{ background: n.color }}><n.icon size={17} /></span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{n.label}</span><span className="block truncate text-xs text-muted">{n.subtitle}</span></span>
              {i === 0 && <CornerDownLeft size={14} className="text-muted" />}
            </button>))}
          {results.length === 0 && <p className="py-6 text-center text-sm text-muted">Tidak ada halaman yang cocok.</p>}
        </div>
      </Modal>
    </>
  )
}

function Pop({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  return (
    <AnimatePresence>
      {open && (<>
        <div className="fixed inset-0 z-40" onClick={onClose} />
        <motion.div initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }}
          className="absolute right-0 top-full z-50 mt-3 w-72 max-w-[85vw] rounded-3xl border border-line bg-surface p-2 shadow-pill">{children}</motion.div></>)}
    </AnimatePresence>
  )
}
