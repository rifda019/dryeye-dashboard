import { useState } from 'react'

// diverging: biru (negatif) - putih - ungu/pink (positif)
export function corrColor(v: number) {
  const a = Math.min(1, Math.abs(v))
  const t = Math.pow(a, 0.7)
  return v >= 0 ? `rgba(99,102,241,${0.08 + t * 0.92})` : `rgba(244,114,182,${0.08 + t * 0.92})`
}

export function Heatmap({ labels, matrix, short }: { labels: string[]; matrix: number[][]; short?: (s: string) => string }) {
  const [hover, setHover] = useState<{ i: number; j: number } | null>(null)
  const sh = short ?? ((s: string) => (s.length > 11 ? s.slice(0, 10) + '…' : s))
  const n = labels.length
  const cell = 'clamp(18px, 2.4vw, 30px)'
  return (
    <div className="relative">
      <div className="overflow-x-auto pb-2">
        <div className="inline-block min-w-full">
          <div className="grid" style={{ gridTemplateColumns: `130px repeat(${n}, ${cell})` }}>
            <div />
            {labels.map((l, j) => (
              <div key={l} className={`relative h-28 text-[10px] font-semibold transition ${hover?.j === j ? 'text-primary' : 'text-muted'}`}>
                <span className="absolute bottom-1 left-1/2 origin-bottom-left -rotate-60 whitespace-nowrap" style={{ transform: 'rotate(-60deg)' }}>{sh(l)}</span>
              </div>
            ))}
            {labels.map((li, i) => (
              <div key={li} className="contents">
                <div className={`flex items-center justify-end pr-2 text-[11px] font-semibold transition ${hover?.i === i ? 'text-primary' : 'text-muted'}`}>{sh(li)}</div>
                {labels.map((lj, j) => {
                  const v = matrix[i][j]
                  return (
                    <div key={lj} onMouseEnter={() => setHover({ i, j })} onMouseLeave={() => setHover(null)}
                      className="aspect-square cursor-crosshair rounded-[5px] border border-white/60 transition hover:scale-125 hover:z-10 dark:border-black/20"
                      style={{ background: corrColor(v), outline: hover && (hover.i === i && hover.j === j) ? '2px solid rgb(var(--ink))' : undefined }}
                      title={`${li} × ${lj}: ${v.toFixed(3)}`} />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
        <div className="flex items-center gap-2"><span>−1</span>
          <div className="h-2.5 w-44 rounded-full" style={{ background: 'linear-gradient(90deg, rgba(244,114,182,1), rgba(244,114,182,.08), rgba(99,102,241,.08), rgba(99,102,241,1))' }} /><span>+1</span></div>
        <div className="min-h-[20px] rounded-lg bg-soft px-3 py-1 font-semibold text-ink">
          {hover ? <>{labels[hover.i]} × {labels[hover.j]} = <span className="text-primary">{matrix[hover.i][hover.j].toFixed(4)}</span></> : 'Arahkan kursor ke sel untuk melihat nilai'}
        </div>
      </div>
    </div>
  )
}
