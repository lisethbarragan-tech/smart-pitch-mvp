'use client'
import { useState } from 'react'
import { X, Download, Loader2 } from 'lucide-react'

export default function GeneradorPDF({ tiendas, filters, onClose }) {
  const [aliado, setAliado]   = useState('')
  const [email, setEmail]     = useState('')
  const [loading, setLoading] = useState(false)

  const activeFilters = Object.entries(filters).filter(([, v]) => v)

  const generarPDF = async () => {
    setLoading(true)
    const { pdf } = await import('@react-pdf/renderer')
    const { ReportePDF } = await import('./ReportePDF')
    const { createElement } = await import('react')

    const blob = await pdf(
      createElement(ReportePDF, { tiendas, aliado, email, filters })
    ).toBlob()

    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `reporte_tiendas_${new Date().toISOString().slice(0,10)}.pdf`
    a.click()
    URL.revokeObjectURL(url)
    setLoading(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Generar reporte PDF</h2>
            <p className="text-sm text-gray-500 mt-0.5">{tiendas.length} tiendas incluidas</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>
        {activeFilters.length > 0 && (
          <div className="px-6 py-3 bg-orange-50 border-b border-orange-100">
            <p className="text-xs font-medium text-orange-700 mb-1">Filtros aplicados:</p>
            <div className="flex flex-wrap gap-1">
              {activeFilters.map(([k, v]) => (
                <span key={k} className="px-2 py-0.5 bg-orange-100 text-orange-800 text-xs rounded-full">{k}: {v}</span>
              ))}
            </div>
          </div>
        )}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del aliado</label>
            <input value={aliado} onChange={e => setAliado(e.target.value)}
              placeholder="Ej: Juan García"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email del aliado (opcional)</label>
            <input value={email} onChange={e => setEmail(e.target.value)}
              type="email" placeholder="aliado@email.com"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300" />
          </div>
        </div>
        <div className="flex gap-3 px-6 pb-6">
          <button onClick={onClose} className="flex-1 px-4 py-2 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
            Cancelar
          </button>
          <button onClick={generarPDF} disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-60 rounded-lg transition-colors">
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Generando...</> : <><Download className="w-4 h-4" /> Descargar PDF</>}
          </button>
        </div>
      </div>
    </div>
  )
}