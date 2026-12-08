export function PreviewTable({ rows, cols, title, tone }: { rows: any[] | null | undefined; cols: string[]; title?: string; tone?: string }) {
  if (!rows) return null
  return (
    <div className="min-w-0">
      {title && <p className="mb-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: tone ? `rgb(var(--${tone}))` : undefined }}>{title}</p>}
      <div className="overflow-auto rounded-xl border border-line">
        <table className="w-full text-xs">
          <thead className="bg-soft"><tr>{cols.map((c) => <th key={c} className="th py-2">{c}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-line">{cols.map((c) => <td key={c} className="td py-1.5 tabular-nums">{typeof r[c] === 'number' && !Number.isInteger(r[c]) ? r[c].toFixed(4) : String(r[c])}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  )
}
