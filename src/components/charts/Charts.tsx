import { Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Brush, ReferenceLine, Area, AreaChart, LabelList } from 'recharts'
import { axisProps, ChartTooltip } from './ChartParts'
import { C } from '../../lib/format'
import type { HistBin } from '../../lib/types'

export const PALETTE = [C.primary, C.sky, C.mint, C.amber, C.rose, C.violet, C.teal, C.orange, C.blue]

export function DonutChart({ data, height = 260, centerLabel, centerValue, fmt }: { data: { name: string; value: number; color?: string }[]; height?: number; centerLabel?: string; centerValue?: string; fmt?: (v: number) => string }) {
  const total = data.reduce((s, d) => s + d.value, 0)
  return (
    <div className="relative" style={{ height }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="88%" paddingAngle={3} cornerRadius={8} stroke="none" animationDuration={800}>
            {data.map((d, i) => <Cell key={i} fill={d.color || PALETTE[i % PALETTE.length]} />)}
          </Pie>
          <Tooltip content={<ChartTooltip fmt={(v: number) => `${fmt ? fmt(v) : v.toLocaleString()} (${((v / total) * 100).toFixed(1)}%)`} />} />
          <Legend verticalAlign="bottom" iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
      {centerValue && <div className="pointer-events-none absolute inset-x-0 top-[38%] -translate-y-1/2 text-center">
        <p className="text-2xl font-extrabold leading-none">{centerValue}</p><p className="mt-1 text-xs text-muted">{centerLabel}</p></div>}
    </div>
  )
}

export interface Series { key: string; name: string; color: string }
export function BarsChart({ data, xKey, series, height = 280, horizontal, stacked, yFmt, colorByPoint, labels, yDomain, xAngle, legend = true, barSize }: {
  data: any[]; xKey: string; series: Series[]; height?: number; horizontal?: boolean; stacked?: boolean; yFmt?: (v: number) => string
  colorByPoint?: string[]; labels?: boolean; yDomain?: [number | string, number | string]; xAngle?: boolean; legend?: boolean; barSize?: number
}) {
  const tipFmt = (v: number) => (yFmt ? yFmt(v) : v.toLocaleString())
  if (horizontal) height = Math.max(height, data.length * 30 + 30)
  return (
    <div style={{ height }}>
      <ResponsiveContainer>
        <BarChart data={data} layout={horizontal ? 'vertical' : 'horizontal'} margin={{ top: 8, right: horizontal ? 36 : 8, left: horizontal ? 8 : -8, bottom: xAngle ? 40 : 0 }} barCategoryGap="22%">
          <CartesianGrid strokeDasharray="3 3" vertical={!!horizontal} horizontal={!horizontal} />
          {horizontal ? (<>
            <XAxis type="number" {...axisProps} tickFormatter={yFmt} domain={yDomain} />
            <YAxis type="category" dataKey={xKey} width={165} {...axisProps} interval={0} />
          </>) : (<>
            <XAxis dataKey={xKey} {...axisProps} interval={0} angle={xAngle ? -35 : 0} textAnchor={xAngle ? 'end' : 'middle'} height={xAngle ? 60 : 30} />
            <YAxis {...axisProps} tickFormatter={yFmt} domain={yDomain} />
          </>)}
          <Tooltip cursor={{ fill: 'rgb(var(--primary) / 0.06)' }} content={<ChartTooltip fmt={tipFmt} />} />
          {series.length > 1 && legend && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />}
          {series.map((s) => (
            <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} stackId={stacked ? 'a' : undefined} radius={stacked ? 0 : horizontal ? [0, 8, 8, 0] : [8, 8, 0, 0]} animationDuration={700} maxBarSize={barSize ?? 56}>
              {colorByPoint && colorByPoint.map((c, i) => <Cell key={i} fill={c} />)}
              {labels && <LabelList dataKey={s.key} position={horizontal ? 'right' : 'top'} formatter={tipFmt} style={{ fontSize: 11, fill: 'rgb(var(--muted))', fontWeight: 700 }} />}
            </Bar>
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function HistogramChart({ bins, kde, showKde, splitTarget, height = 260, color = C.primary, unit }: { bins: HistBin[]; kde?: { x: number; y: number }[]; showKde?: boolean; splitTarget?: boolean; height?: number; color?: string; unit?: string }) {
  const total = bins.reduce((s, b) => s + b.count, 0)
  const w = bins[0] ? bins[0].x1 - bins[0].x0 : 1
  const data = bins.map((b) => ({ ...b, label: b.mid ?? (b.x0 + b.x1) / 2 }))
  // KDE: skala density -> jumlah per bin agar sebanding dengan bar
  const kdeData = showKde && kde ? kde.map((p) => ({ label: p.x, kde: p.y * total * w })) : []
  const merged = [...data.map((d) => ({ ...d })), ...kdeData].sort((a, b) => a.label - b.label)
  return (
    <div style={{ height }}>
      <ResponsiveContainer>
        <ComposedChart data={merged} margin={{ top: 8, right: 8, left: -8, bottom: 0 }} barCategoryGap={1}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" type="number" domain={['dataMin', 'dataMax']} {...axisProps} tickFormatter={(v) => (Math.abs(v) >= 100 ? Math.round(v).toString() : (+v).toFixed(1))} />
          <YAxis {...axisProps} />
          <Tooltip content={<ChartTooltip title={undefined} fmt={(v: number) => v.toLocaleString(undefined, { maximumFractionDigits: 1 })} />} labelFormatter={(l) => `${unit ?? ''}${l}`} />
          {splitTarget ? (<>
            <Bar dataKey="y" name="Dry Eye (Y)" stackId="s" fill={C.pos} />
            <Bar dataKey="n" name="No Dry Eye (N)" stackId="s" fill={C.neg} radius={[4, 4, 0, 0]} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
          </>) : <Bar dataKey="count" name="Frekuensi" fill={color} radius={[4, 4, 0, 0]} fillOpacity={0.85} />}
          {showKde && <Line dataKey="kde" name="KDE" stroke={C.rose} strokeWidth={2.5} dot={false} type="monotone" connectNulls />}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

export function LinesChart({ data, xKey, series, height = 280, brush, yFmt, area, yDomain }: { data: any[]; xKey: string; series: Series[]; height?: number; brush?: boolean; yFmt?: (v: number) => string; area?: boolean; yDomain?: [any, any] }) {
  const Chart: any = area ? AreaChart : LineChart
  return (
    <div style={{ height }}>
      <ResponsiveContainer>
        <Chart data={data} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
          <defs>{series.map((s) => <linearGradient key={s.key} id={`g-${s.key}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={s.color} stopOpacity={0.35} /><stop offset="100%" stopColor={s.color} stopOpacity={0.02} /></linearGradient>)}</defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={xKey} {...axisProps} />
          <YAxis {...axisProps} tickFormatter={yFmt} domain={yDomain} />
          <Tooltip content={<ChartTooltip fmt={(v: number) => (yFmt ? yFmt(v) : v.toLocaleString(undefined, { maximumFractionDigits: 4 }))} />} />
          {series.length > 1 && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />}
          {series.map((s) => area
            ? <Area key={s.key} dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2.5} fill={`url(#g-${s.key})`} type="monotone" />
            : <Line key={s.key} dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2.5} dot={{ r: 2.5 }} activeDot={{ r: 5 }} type="monotone" />)}
          {brush && <Brush dataKey={xKey} height={22} stroke={C.primary} travellerWidth={8} fill="rgb(var(--soft))" />}
        </Chart>
      </ResponsiveContainer>
    </div>
  )
}
export { ReferenceLine }
