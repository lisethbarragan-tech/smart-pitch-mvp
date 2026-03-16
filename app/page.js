'use client'
import { useState, useEffect, useCallback } from 'react'
import { Download, Search, Filter, RefreshCw, Store } from 'lucide-react'
import GeneradorPDF from '@/components/GeneradorPDF'

const COLS = [
  { key: 'store_name',       label: 'Tienda' },
  { key: 'country_store_id', label: 'Store ID' },
  { key: 'store_city',       label: 'Ciudad' },
  { key: 'ops_zone',         label: 'Zona' },
  { key: 'canal',            label: 'Canal' },
  { key: 'brand_category',   label: 'Categoría' },
  { key: 'aging',            label: 'Aging' },
  { key: 'ordenes_lw',       label: 'Órdenes LW' },
  { key: 'ordenes_l4w_hoy',  label: 'Órdenes L4W' },
  { key: 'gmv_l4w_usd',      label: 'GMV L4W USD' },
  { key: 'ava_status',       label: 'AVA Status' },
  { key: 'catalog_quality',  label: 'Catálogo' },
  { key: 'resultado_gestion',label: 'Resultado' },
  { key: 'farmer',           label: 'Farmer' },
]

function Badge({ value }) {
  const map = {
    'SI': 'bg-green-100 text-green-800',
    'NO': 'bg-red-100 text-red-800',
    'A':  'bg-blue-100 text-blue-800',
    'B':  'bg-yellow-100 text-yellow-800',
    'C':  'bg-red-100 text-red-800',
    'M1': 'bg-purple-100 text-purple-800',
    'M2+':'bg-indigo-100 text-indigo-800',
  }
  const cls = map[value] || 'bg-gray-100 text-gray-700'
  return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>{value ?? '—'}</span>
}

export default function Home() {
  const [tiendas, setTiendas]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [showPDF, setShowPDF]   = useState(false)
  const [filters, setFilters]   = useState({ city:'', zone:'', canal:'', aging:'', farmer:'', category:'', search:'' })
  const [opciones, setOpciones] = useState({ cities:[], zones:[], canales:[], agings:[], farmers:[], categories:[] })

  const fetchTiendas = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v) })
    const res = await fetch(`/api/tiendas?${params}`)
    const data = await res.json()
    setTiendas(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [filters])

  useEffect(() => {
    fetch('/api/tiendas')
      .then(r => r.json())
      .then(data => {
        if (!Array.isArray(data)) return
        const uniq = (arr) => [...new Set(arr.filter(Boolean))].sort()
        setOpciones({
          cities:     uniq(data.map(d => d.store_city)),
          zones:      uniq(data.map(d => d.ops_zone)),
          canales:    uniq(data.map(d => d.canal)),
          agings:     uniq(data.map(d => d.aging)),
          farmers:    uniq(data.map(d => d.farmer)),
          categories: uniq(data.map(d => d.brand_category)),
        })
      })
  }, [])

  useEffect(() => { fetchTiendas() }, [fetchTiendas])

  const setFilter = (k, v) => setFilters(f => ({ ...f, [k]: v }))
  const clearFilters = () => setFilters({ city:'', zone:'', canal:'', aging:'', farmer:'', category:'', search:'' })
  const activeFilters = Object.values(filters).filter(Boolean).length

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-screen-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-orange-500 p-2 rounded-lg">
              <Store className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Smart Pitch MVP</h1>
              <p className="text-xs text-gray-500">{tiendas.length} tiendas{activeFilters > 0 ? ` · ${activeFilters} filtro(s) activo(s)` : ''}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={fetchTiendas} className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
              <RefreshCw className="w-4 h-4" /> Actualizar
            </button>
            <button onClick={() => setShowPDF(true)} disabled={tiendas.length === 0} className="flex items-center gap-1.5 px-4 py-2 text-sm text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-50 rounded-lg transition-colors">
              <Download className="w-4 h-4" /> Generar PDF
            </button>
          </div>
        </div>
      </header>
      <div className="bg-white border-b border-gray-100 px-6 py-3">
        <div className="max-w-screen-xl mx-auto">
          <div className="flex flex-wrap gap-2 items-center">
            <Filter className="w-4 h-4 text-gray-400" />
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={filters.search} onChange={e => setFilter('search', e.target.value)} placeholder="Buscar tienda..." className="pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded-lg w-44 focus:outline-none focus:ring-2 focus:ring-orange-300" />
            </div>
            {[
              { key:'city',     label:'Ciudad',    opts: opciones.cities },
              { key:'zone',     label:'Zona',      opts: opciones.zones },
              { key:'canal',    label:'Canal',     opts: opciones.canales },
              { key:'aging',    label:'Aging',     opts: opciones.agings },
              { key:'farmer',   label:'Farmer',    opts: opciones.farmers },
              { key:'category', label:'Categoría', opts: opciones.categories },
            ].map(({ key, label, opts }) => (
              <select key={key} value={filters[key]} onChange={e => setFilter(key, e.target.value)} className="px-2 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white">
                <option value="">{label}</option>
                {opts.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            ))}
            {activeFilters > 0 && (
              <button onClick={clearFilters} className="px-3 py-1.5 text-xs text-orange-600 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors">Limpiar filtros</button>
            )}
          </div>
        </div>
      </div>
      <main className="max-w-screen-xl mx-auto px-6 py-4">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
          </div>
        ) : tiendas.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <Store className="w-12 h-12 mb-3 opacity-30" />
            <p className="text-sm">No se encontraron tiendas con estos filtros</p>
            <button onClick={clearFilters} className="mt-2 text-orange-500 text-sm underline">Limpiar filtros</button>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    {COLS.map(col => (
                      <th key={col.key} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{col.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {tiendas.map((t, i) => (
                    <tr key={t.id || i} className="hover:bg-orange-50 transition-colors">
                      {COLS.map(col => {
                        const val = t[col.key]
                        const isBadge = ['aging','catalog_quality'].includes(col.key)
                        return (
                          <td key={col.key} className="px-4 py-2.5 whitespace-nowrap text-gray-700">
                            {isBadge ? <Badge value={val} /> : typeof val === 'number' ? (col.key.includes('gmv') ? `$${val.toFixed(2)}` : val.toLocaleString()) : val ?? <span className="text-gray-300">—</span>}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
      {showPDF && <GeneradorPDF tiendas={tiendas} filters={filters} onClose={() => setShowPDF(false)} />}
    </div>
  )
}