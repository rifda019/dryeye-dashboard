import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp, Download, Plus, Sun, Moon } from 'lucide-react'
import { Navbar } from './Navbar'
import { RadialSidebar } from './RadialSidebar'
import { useData } from '../../context/DataContext'
import { useTheme } from '../../context/ThemeContext'
import { useToast } from '../../context/ToastContext'
import { downloadJSON } from '../../lib/export'
import { ErrorState, PageSkeleton } from '../ui/Misc'

function Fab() {
  const [open, setOpen] = useState(false)
  const { data } = useData(); const { dark, toggle } = useTheme(); const toast = useToast()
  const acts = [
    { icon: <ArrowUp size={18} />, label: 'Ke atas', run: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
    { icon: dark ? <Sun size={18} /> : <Moon size={18} />, label: dark ? 'Mode terang' : 'Mode gelap', run: toggle },
    { icon: <Download size={18} />, label: 'Unduh hasil (JSON)', run: () => { if (data) { downloadJSON(data, 'dryeye_analytics_results.json'); toast({ title: 'Hasil analisis diunduh' }) } } },
  ]
  return (
    <div className="fixed bottom-5 right-5 z-[50] flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6">
      <AnimatePresence>{open && acts.map((a, i) => (
        <motion.button key={a.label} initial={{ opacity: 0, y: 14, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 14, scale: 0.8 }} transition={{ delay: (acts.length - i) * 0.03 }}
          onClick={() => { a.run(); setOpen(false) }} className="flex items-center gap-2.5 rounded-full border border-line bg-surface py-2 pl-4 pr-2 text-sm font-bold shadow-pill hover:border-primary/40">
          {a.label}<span className="grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-primary">{a.icon}</span></motion.button>))}
      </AnimatePresence>
      <button onClick={() => setOpen((o) => !o)} aria-label="Aksi cepat" aria-expanded={open} className="grid h-12 w-12 place-items-center rounded-full border border-line bg-surface text-primary shadow-pill transition hover:scale-105">
        <Plus size={22} className={`transition ${open ? 'rotate-45' : ''}`} /></button>
    </div>
  )
}

export function DashboardLayout() {
  const { status, error, reload } = useData()
  const loc = useLocation()
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 pb-32 pt-28 sm:px-6 sm:pt-32">
        {status === 'loading' && <PageSkeleton />}
        {status === 'error' && <ErrorState message={error ?? ''} onRetry={reload} />}
        {status === 'ready' && (
          <AnimatePresence mode="wait">
            <motion.div key={loc.pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}><Outlet /></motion.div>
          </AnimatePresence>)}
      </main>
      <RadialSidebar />
      <Fab />
    </div>
  )
}
