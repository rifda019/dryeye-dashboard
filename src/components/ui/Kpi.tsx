import { ReactNode, useEffect, useRef } from 'react'
import { animate, motion, useInView } from 'framer-motion'
import { useState } from 'react'

export function AnimatedNumber({ value, decimals = 0, suffix = '' }: { value: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const [txt, setTxt] = useState('0')
  useEffect(() => {
    if (!inView) return
    const c = animate(0, value, { duration: 1.1, ease: 'easeOut', onUpdate: (v) => setTxt(v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })) })
    return () => c.stop()
  }, [inView, value, decimals])
  return <span ref={ref}>{txt}{suffix}</span>
}

export function KpiCard({ label, value, decimals = 0, suffix, icon, tone, hint, index = 0 }: { label: string; value: number | null; decimals?: number; suffix?: string; icon: ReactNode; tone: string; hint?: string; index?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} whileHover={{ y: -3 }}
      className="card group relative overflow-hidden p-5" style={{ background: `linear-gradient(145deg, rgb(var(--${tone}) / .13), rgb(var(--surface)) 62%)` }}>
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-20 blur-2xl transition group-hover:opacity-40" style={{ background: `rgb(var(--${tone}))` }} />
      <div className="relative flex items-start justify-between">
        <div className="grid h-11 w-11 place-items-center rounded-2xl text-white shadow-md" style={{ background: `linear-gradient(135deg, rgb(var(--${tone})), rgb(var(--${tone}) / .7))` }}>{icon}</div>
      </div>
      <p className="relative mt-4 text-3xl font-extrabold tracking-tight">{value === null ? <span className="text-muted">—</span> : <AnimatedNumber value={value} decimals={decimals} suffix={suffix} />}</p>
      <p className="relative mt-0.5 text-sm font-semibold text-muted">{label}</p>
      {hint && <p className="relative mt-0.5 text-xs text-muted/80">{hint}</p>}
    </motion.div>
  )
}
