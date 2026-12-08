import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { NAV } from '../../lib/nav'
import { cls } from '../../lib/format'

// Dua cincin busur 90° (kiri-bawah): 5 item di cincin dalam, 8 item di cincin luar.
const RINGS = [{ r: 118, count: 5, size: 46 }, { r: 215, count: 8, size: 46 }]
const BTN = 60

function useIsRadial() {
  const [ok, setOk] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 768 && window.innerHeight >= 560)
  useEffect(() => { const f = () => setOk(window.innerWidth >= 768 && window.innerHeight >= 560); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f) }, [])
  return ok
}

export function RadialSidebar() {
  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState<string | null>(null)
  const loc = useLocation(); const nav = useNavigate()
  const radial = useIsRadial()
  const idx = NAV.findIndex((n) => n.path === loc.pathname)
  const current = NAV[idx < 0 ? 0 : idx]

  useEffect(() => setOpen(false), [loc.pathname])
  useEffect(() => { const h = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h) }, [])

  const items = useMemo(() => {
    let k = 0
    return RINGS.flatMap((ring) => Array.from({ length: ring.count }, (_, i) => {
      const nv = NAV[k++]
      // sudut dari atas (-90°) sampai kanan (0°)
      const a = (-90 + (90 / (ring.count - 1)) * i) * (Math.PI / 180)
      return { nv, x: Math.cos(a) * ring.r, y: Math.sin(a) * ring.r, size: ring.size, order: k }
    }))
  }, [])

  const go = (p: string) => { nav(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <>
      <AnimatePresence>
        {open && <motion.div key="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}
          className="fixed inset-0 z-[55] bg-slate-900/20 backdrop-blur-[3px]" />}
      </AnimatePresence>

      <nav aria-label="Navigasi utama" className="fixed bottom-5 left-5 z-[60] sm:bottom-6 sm:left-6" style={{ width: BTN, height: BTN }}>
        {/* cincin dekoratif */}
        <AnimatePresence>
          {open && radial && RINGS.map((ring, i) => (
            <motion.div key={i} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 20, delay: i * 0.04 }}
              className="pointer-events-none absolute rounded-full border border-dashed border-primary/25" style={{ width: ring.r * 2, height: ring.r * 2, left: BTN / 2 - ring.r, top: BTN / 2 - ring.r, clipPath: 'inset(0 0 50% 50%)', transformOrigin: 'center' }} />
          ))}
        </AnimatePresence>

        {/* item radial (desktop/tablet) */}
        <AnimatePresence>
          {open && radial && items.map(({ nv, x, y, size, order }) => {
            const active = nv.path === current.path
            return (
              <motion.button key={nv.path} onClick={() => go(nv.path)} onMouseEnter={() => setHover(nv.path)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(nv.path)} onBlur={() => setHover(null)}
                aria-label={nv.label} aria-current={active ? 'page' : undefined}
                initial={{ x: 0, y: 0, scale: 0, opacity: 0, rotate: -180 }} animate={{ x, y, scale: 1, opacity: 1, rotate: 0 }} exit={{ x: 0, y: 0, scale: 0, opacity: 0, rotate: 90 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22, delay: order * 0.022 }} whileHover={{ scale: 1.18 }} whileTap={{ scale: 0.92 }}
                className="absolute grid place-items-center rounded-full border border-white/70 bg-surface shadow-pill dark:border-white/10"
                style={{ width: size, height: size, left: BTN / 2 - size / 2, top: BTN / 2 - size / 2, color: nv.color }}>
                {active && <motion.span layoutId="radial-active" className="absolute -inset-1 rounded-full border-2" style={{ borderColor: nv.color }} />}
                <span className="absolute inset-0 rounded-full opacity-15" style={{ background: nv.color }} />
                <nv.icon size={size * 0.42} strokeWidth={2.2} className="relative" />
                {active && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-surface" style={{ background: nv.color }} />}
                <AnimatePresence>{hover === nv.path && (
                  <motion.span initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} role="tooltip"
                    className="pointer-events-none absolute left-full top-1/2 ml-3 -translate-y-1/2 whitespace-nowrap rounded-xl bg-ink px-3 py-1.5 text-xs font-bold text-surface shadow-lg">{nv.label}</motion.span>)}</AnimatePresence>
              </motion.button>
            )
          })}
        </AnimatePresence>

        {/* tombol utama */}
        <motion.button onClick={() => setOpen((o) => !o)} whileTap={{ scale: 0.92 }} aria-expanded={open} aria-label={open ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          className="absolute inset-0 grid place-items-center rounded-full bg-gradient-to-br from-primary via-violet to-sky text-white shadow-glow">
          <span className="absolute -inset-1.5 rounded-full opacity-40 blur-md" style={{ background: current.color }} />
          <span className="absolute inset-0 rounded-full bg-gradient-to-br from-primary via-violet to-sky" />
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ type: 'spring', stiffness: 220, damping: 16 }} className="relative">
            {open ? <X size={26} /> : <Menu size={26} />}
          </motion.span>
        </motion.button>

        {/* label halaman aktif */}
        {!open && <div className="pointer-events-none absolute left-[72px] top-1/2 hidden -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface/90 py-1.5 pl-2 pr-3.5 text-xs font-bold shadow-card backdrop-blur md:flex">
          <span className="grid h-6 w-6 place-items-center rounded-full text-white" style={{ background: current.color }}><current.icon size={13} /></span>{current.short}
        </div>}
      </nav>

      {/* drawer (mobile / layar pendek) */}
      <AnimatePresence>
        {open && !radial && (
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            className="fixed inset-x-0 bottom-0 z-[58] max-h-[82vh] overflow-auto rounded-t-[2rem] border-t border-line bg-surface px-4 pb-28 pt-5 shadow-pill">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
            <p className="mb-3 px-1 text-xs font-bold uppercase tracking-wider text-muted">Navigasi</p>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
              {NAV.map((n, i) => {
                const active = n.path === current.path
                return (
                  <motion.button key={n.path} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.025 }} onClick={() => go(n.path)}
                    className={cls('flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition', active ? 'border-transparent shadow-card' : 'border-line')} style={active ? { background: `${n.color}18`, outline: `2px solid ${n.color}` } : undefined}>
                    <span className="grid h-11 w-11 place-items-center rounded-full text-white" style={{ background: n.color }}><n.icon size={20} /></span>
                    <span className="text-[11px] font-bold leading-tight">{n.short}</span>
                  </motion.button>)
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
