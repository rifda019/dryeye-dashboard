import { ReactNode, useMemo, useState, useEffect } from 'react'
import { ColumnDef, flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, SortingState, VisibilityState, RowSelectionState, ColumnFiltersState, useReactTable } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Columns3, Download, FileSpreadsheet, Filter, Search, X } from 'lucide-react'
import { cls } from '../../lib/format'
import { downloadCSV, downloadExcel } from '../../lib/export'
import { useToast } from '../../context/ToastContext'
import { Modal } from '../ui/Modal'
import { EmptyState } from '../ui/Misc'

export interface GridCol { id: string; header: string; accessor: (row: any, index: number) => any; render?: (v: any, row: any) => ReactNode; numeric?: boolean; hidden?: boolean }

// filter kolom: teks ("abc"), angka (">10", "<=5", "10-20", "=3")
function matchFilter(value: any, q: string) {
  const s = q.trim(); if (!s) return true
  if (typeof value === 'number') {
    let m = s.match(/^(>=|<=|>|<|=)\s*(-?\d+(\.\d+)?)$/)
    if (m) { const n = +m[2]; return m[1] === '>' ? value > n : m[1] === '<' ? value < n : m[1] === '>=' ? value >= n : m[1] === '<=' ? value <= n : value === n }
    m = s.match(/^(-?\d+(\.\d+)?)\s*-\s*(-?\d+(\.\d+)?)$/)
    if (m) return value >= +m[1] && value <= +m[3]
  }
  return String(value).toLowerCase().includes(s.toLowerCase())
}

export function DataGrid({ data, columns, title, filename = 'data', pageSizes = [10, 25, 50, 100], defaultPageSize = 10, maxHeight = 520, selectable, onRowClick, toolbar, searchPlaceholder = 'Cari di semua kolom…', columnFilters, exportSheet = 'Data', dense, initialSort }: {
  data: any[]; columns: GridCol[]; title?: string; filename?: string; pageSizes?: number[]; defaultPageSize?: number; maxHeight?: number
  selectable?: boolean; onRowClick?: (row: any) => void; toolbar?: ReactNode; searchPlaceholder?: string; columnFilters?: boolean; exportSheet?: string; dense?: boolean; initialSort?: SortingState
}) {
  const toast = useToast()
  const [sorting, setSorting] = useState<SortingState>(initialSort ?? [])
  const [global, setGlobal] = useState('')
  const [vis, setVis] = useState<VisibilityState>(() => Object.fromEntries(columns.filter((c) => c.hidden).map((c) => [c.id, false])))
  const [sel, setSel] = useState<RowSelectionState>({})
  const [colF, setColF] = useState<ColumnFiltersState>([])
  const [showF, setShowF] = useState(false)
  const [menu, setMenu] = useState(false)
  const [confirm, setConfirm] = useState<null | 'csv' | 'xlsx' | 'sel'>(null)

  const defs = useMemo<ColumnDef<any>[]>(() => {
    const base: ColumnDef<any>[] = columns.map((c) => ({
      id: c.id, header: c.header, accessorFn: c.accessor, meta: c, enableGlobalFilter: true,
      filterFn: (row, id, val) => matchFilter(row.getValue(id), val),
      cell: (ctx) => (c.render ? c.render(ctx.getValue(), ctx.row.original) : <>{ctx.getValue() as any}</>),
    }))
    if (selectable) base.unshift({
      id: '__sel', enableSorting: false, enableHiding: false, enableColumnFilter: false,
      header: ({ table }) => <input type="checkbox" aria-label="Pilih halaman" className="h-4 w-4 accent-primary" checked={table.getIsAllPageRowsSelected()} onChange={table.getToggleAllPageRowsSelectedHandler()} />,
      cell: ({ row }) => <input type="checkbox" aria-label="Pilih baris" className="h-4 w-4 accent-primary" checked={row.getIsSelected()} onClick={(e) => e.stopPropagation()} onChange={row.getToggleSelectedHandler()} />,
    })
    return base
  }, [columns, selectable])

  const table = useReactTable({
    data, columns: defs, state: { sorting, globalFilter: global, columnVisibility: vis, rowSelection: sel, columnFilters: colF },
    onSortingChange: setSorting, onGlobalFilterChange: setGlobal, onColumnVisibilityChange: setVis, onRowSelectionChange: setSel, onColumnFiltersChange: setColF,
    globalFilterFn: (row, _id, val) => { const q = String(val).toLowerCase(); return row.getVisibleCells().some((c) => c.column.id !== '__sel' && String(c.getValue() ?? '').toLowerCase().includes(q)) },
    getCoreRowModel: getCoreRowModel(), getFilteredRowModel: getFilteredRowModel(), getSortedRowModel: getSortedRowModel(), getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: defaultPageSize } },
  })
  useEffect(() => { table.setPageIndex(0) }, [global, colF])  // eslint-disable-line

  const filteredCount = table.getPrePaginationRowModel().rows.length
  const { pageIndex, pageSize } = table.getState().pagination
  const pageCount = table.getPageCount()
  const selCount = Object.keys(sel).length
  const visibleCols = table.getVisibleLeafColumns().filter((c) => c.id !== '__sel')

  const doExport = async (kind: 'csv' | 'xlsx' | 'sel') => {
    const rows = kind === 'sel' ? table.getSelectedRowModel().rows : table.getPrePaginationRowModel().rows
    const heads = visibleCols.map((c) => String((c.columnDef.meta as GridCol).header))
    const body = rows.map((r) => visibleCols.map((c) => r.getValue(c.id)))
    try {
      if (kind === 'xlsx') await downloadExcel(heads, body, filename, exportSheet)
      else downloadCSV(heads, body, filename + (kind === 'sel' ? '_selected' : ''))
      toast({ title: 'Export berhasil', msg: `${body.length.toLocaleString()} baris × ${heads.length} kolom diunduh sebagai ${kind === 'xlsx' ? 'Excel' : 'CSV'}.` })
    } catch (e: any) { toast({ kind: 'error', title: 'Export gagal', msg: String(e?.message ?? e) }) }
    setConfirm(null)
  }
  const askExport = (k: 'csv' | 'xlsx') => (filteredCount > 5000 ? setConfirm(k) : doExport(k))

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {title && <h3 className="mr-auto text-base font-extrabold">{title}</h3>}
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input pl-9" placeholder={searchPlaceholder} value={global} onChange={(e) => setGlobal(e.target.value)} aria-label="Cari" />
          {global && <button onClick={() => setGlobal('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink" aria-label="Hapus pencarian"><X size={15} /></button>}
        </div>
        {toolbar}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {columnFilters && <button className={cls('btn', showF && 'border-primary text-primary')} onClick={() => setShowF((s) => !s)}><Filter size={15} />Filter{colF.length > 0 && <span className="chip bg-primary text-white">{colF.length}</span>}</button>}
          <div className="relative">
            <button className="btn" onClick={() => setMenu((m) => !m)} aria-expanded={menu}><Columns3 size={15} />Kolom</button>
            {menu && (<>
              <div className="fixed inset-0 z-30" onClick={() => setMenu(false)} />
              <div className="absolute right-0 z-40 mt-2 max-h-72 w-60 overflow-auto rounded-2xl border border-line bg-surface p-2 shadow-pill">
                <div className="mb-1 flex justify-between px-2 py-1 text-xs font-bold text-primary"><button onClick={() => table.toggleAllColumnsVisible(true)}>Tampilkan semua</button></div>
                {table.getAllLeafColumns().filter((c) => c.id !== '__sel').map((c) => (
                  <label key={c.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-soft">
                    <input type="checkbox" className="accent-primary" checked={c.getIsVisible()} onChange={c.getToggleVisibilityHandler()} />{String((c.columnDef.meta as GridCol).header)}
                  </label>))}
              </div></>)}
          </div>
          <button className="btn" onClick={() => askExport('csv')}><Download size={15} />CSV</button>
          <button className="btn" onClick={() => askExport('xlsx')}><FileSpreadsheet size={15} />Excel</button>
          {selectable && <button className="btn btn-primary" disabled={!selCount} onClick={() => doExport('sel')}><Download size={15} />Ekspor terpilih ({selCount})</button>}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line">
        <div className="overflow-auto" style={{ maxHeight }}>
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-10 bg-soft/95 backdrop-blur">
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id}>
                  {hg.headers.map((h) => {
                    const meta = h.column.columnDef.meta as GridCol | undefined
                    const dir = h.column.getIsSorted()
                    return (
                      <th key={h.id} className={cls('th border-b border-line', meta?.numeric && 'text-right')}>
                        {h.column.getCanSort() ? (
                          <button onClick={h.column.getToggleSortingHandler()} className="inline-flex items-center gap-1 uppercase hover:text-primary">
                            {flexRender(h.column.columnDef.header, h.getContext())}
                            {dir === 'asc' ? <ArrowUp size={13} className="text-primary" /> : dir === 'desc' ? <ArrowDown size={13} className="text-primary" /> : <ArrowUpDown size={12} className="opacity-40" />}
                          </button>
                        ) : flexRender(h.column.columnDef.header, h.getContext())}
                      </th>)
                  })}
                </tr>))}
              {showF && (
                <tr className="bg-surface">
                  {table.getVisibleLeafColumns().map((c) => (
                    <th key={c.id} className="border-b border-line px-2 py-2">
                      {c.id !== '__sel' && <input className="input px-2 py-1 text-xs font-normal normal-case" placeholder={(c.columnDef.meta as GridCol).numeric ? '>10, 5-20' : 'filter…'} value={(c.getFilterValue() as string) ?? ''} onChange={(e) => c.setFilterValue(e.target.value || undefined)} aria-label={`Filter ${(c.columnDef.meta as GridCol).header}`} />}
                    </th>))}
                </tr>)}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id} onClick={() => onRowClick?.(row.original)} className={cls('border-b border-line/70 transition last:border-0 hover:bg-primary/[0.04]', onRowClick && 'cursor-pointer', row.getIsSelected() && 'bg-primary/[0.07]')}>
                  {row.getVisibleCells().map((cell) => {
                    const meta = cell.column.columnDef.meta as GridCol | undefined
                    return <td key={cell.id} className={cls('td', dense && 'py-1.5', meta?.numeric && 'text-right tabular-nums')}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                  })}
                </tr>))}
            </tbody>
          </table>
          {filteredCount === 0 && <div className="p-6"><EmptyState title="Tidak ada hasil" hint="Ubah kata kunci pencarian atau hapus filter kolom." /></div>}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <p>Menampilkan <b className="text-ink">{filteredCount ? (pageIndex * pageSize + 1).toLocaleString() : 0}–{Math.min((pageIndex + 1) * pageSize, filteredCount).toLocaleString()}</b> dari <b className="text-ink">{filteredCount.toLocaleString()}</b> baris{filteredCount !== data.length && <> (disaring dari {data.length.toLocaleString()})</>} · {visibleCols.length} kolom</p>
        <div className="flex flex-wrap items-center gap-2">
          <select className="input w-auto py-1.5" value={pageSize} onChange={(e) => table.setPageSize(+e.target.value)} aria-label="Baris per halaman">{pageSizes.map((s) => <option key={s} value={s}>{s} / halaman</option>)}</select>
          <button className="btn px-2" onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()} aria-label="Halaman pertama"><ChevronsLeft size={16} /></button>
          <button className="btn px-2" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} aria-label="Sebelumnya"><ChevronLeft size={16} /></button>
          <span className="min-w-[88px] text-center font-semibold text-ink">{pageIndex + 1} / {Math.max(1, pageCount)}</span>
          <button className="btn px-2" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} aria-label="Berikutnya"><ChevronRight size={16} /></button>
          <button className="btn px-2" onClick={() => table.setPageIndex(pageCount - 1)} disabled={!table.getCanNextPage()} aria-label="Halaman terakhir"><ChevronsRight size={16} /></button>
        </div>
      </div>

      <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Konfirmasi export data besar"
        footer={<><button className="btn" onClick={() => setConfirm(null)}>Batal</button><button className="btn btn-primary" onClick={() => confirm && doExport(confirm)}>Ya, unduh</button></>}>
        <p className="text-sm text-muted">Anda akan mengunduh <b className="text-ink">{filteredCount.toLocaleString()} baris × {visibleCols.length} kolom</b> sebagai {confirm === 'xlsx' ? 'Excel (.xlsx)' : 'CSV'}. Proses Excel pada data besar dapat memerlukan beberapa detik.</p>
      </Modal>
    </div>
  )
}
