export const fmt = (v: number | null | undefined, d = 2) =>
  v === null || v === undefined || Number.isNaN(v) ? '—' : v.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 })
export const pct = (v: number, d = 2) => `${(v * 100).toFixed(d)}%`
export const pctRaw = (v: number, d = 2) => `${v.toFixed(d)}%`
export const pFmt = (p: number) => (p < 0.0001 ? '< 0.0001' : p.toFixed(4))
export const cls = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ')

// Palet konsisten untuk seluruh dashboard
export const C = {
  primary: '#6366F1', sky: '#38BDF8', mint: '#34D399', amber: '#FBBF24', rose: '#F472B6', violet: '#A78BFA',
  teal: '#2DD4BF', blue: '#60A5FA', orange: '#FB923C',
  pos: '#6366F1', neg: '#38BDF8',   // Y / N
  train: '#60A5FA', test: '#A78BFA',
}
