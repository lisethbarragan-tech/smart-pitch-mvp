import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'

const S = StyleSheet.create({
  page:        { fontFamily: 'Helvetica', fontSize: 9, padding: 32, backgroundColor: '#FFFFFF' },
  header:      { marginBottom: 20 },
  headerTop:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, paddingBottom: 12, borderBottom: '2px solid #F97316' },
  title:       { fontSize: 18, fontFamily: 'Helvetica-Bold', color: '#111827' },
  subtitle:    { fontSize: 9, color: '#6B7280', marginTop: 3 },
  statsRow:    { flexDirection: 'row', gap: 8, marginBottom: 16 },
  statBox:     { flex: 1, backgroundColor: '#F9FAFB', borderRadius: 6, padding: 8, border: '1px solid #E5E7EB' },
  statNum:     { fontSize: 14, fontFamily: 'Helvetica-Bold', color: '#F97316' },
  statLabel:   { fontSize: 7, color: '#6B7280', marginTop: 2 },
  filtersRow:  { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 12 },
  filterBadge: { backgroundColor: '#FED7AA', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  filterText:  { fontSize: 7, color: '#9A3412' },
  table:       { borderRadius: 4, overflow: 'hidden', border: '1px solid #E5E7EB' },
  thead:       { backgroundColor: '#111827', flexDirection: 'row' },
  th:          { padding: '6 4', color: '#FFFFFF', fontFamily: 'Helvetica-Bold', fontSize: 7, textTransform: 'uppercase' },
  tr:          { flexDirection: 'row', borderBottom: '1px solid #F3F4F6' },
  trAlt:       { flexDirection: 'row', borderBottom: '1px solid #F3F4F6', backgroundColor: '#FAFAFA' },
  td:          { padding: '5 4', color: '#374151', fontSize: 7.5 },
  footer:      { position: 'absolute', bottom: 20, left: 32, right: 32, flexDirection: 'row', justifyContent: 'space-between', borderTop: '1px solid #E5E7EB', paddingTop: 6 },
  footerText:  { fontSize: 7, color: '#9CA3AF' },
  badge:       { borderRadius: 3, paddingHorizontal: 4, paddingVertical: 1, alignSelf: 'flex-start' },
  badgeText:   { fontSize: 6.5, fontFamily: 'Helvetica-Bold' },
})

const COLS = [
  { key: 'store_name',        label: 'Tienda',    w: 130 },
  { key: 'store_city',        label: 'Ciudad',    w: 55 },
  { key: 'ops_zone',          label: 'Zona',      w: 50 },
  { key: 'canal',             label: 'Canal',     w: 55 },
  { key: 'aging',             label: 'Aging',     w: 28 },
  { key: 'ordenes_lw',        label: 'Ord LW',    w: 35 },
  { key: 'ordenes_l4w_hoy',   label: 'Ord L4W',   w: 35 },
  { key: 'gmv_l4w_usd',       label: 'GMV L4W',   w: 48 },
  { key: 'ava_status',        label: 'AVA',       w: 55 },
  { key: 'catalog_quality',   label: 'Cat.',      w: 25 },
  { key: 'resultado_gestion', label: 'Resultado', w: 65 },
]

function getBadgeStyle(key, val) {
  if (key === 'aging') {
    const m = { M1: ['#EDE9FE','#5B21B6'], M2: ['#DBEAFE','#1E40AF'], 'M2+': ['#DBEAFE','#1E40AF'] }
    return m[val] || ['#F3F4F6','#374151']
  }
  if (key === 'catalog_quality') {
    const m = { A: ['#D1FAE5','#065F46'], B: ['#FEF3C7','#92400E'], C: ['#FEE2E2','#991B1B'] }
    return m[val] || ['#F3F4F6','#374151']
  }
  return null
}

function Cell({ col, value }) {
  const badge = getBadgeStyle(col.key, value)
  const display = value == null ? '—'
    : col.key === 'gmv_l4w_usd' ? `$${Number(value).toFixed(2)}`
    : col.key === 'ordenes_lw' || col.key === 'ordenes_l4w_hoy' ? Number(value).toLocaleString()
    : String(value)

  return (
    <View style={[S.td, { width: col.w }]}>
      {badge ? (
        <View style={[S.badge, { backgroundColor: badge[0] }]}>
          <Text style={[S.badgeText, { color: badge[1] }]}>{display}</Text>
        </View>
      ) : (
        <Text numberOfLines={1}>{display}</Text>
      )}
    </View>
  )
}

export function ReportePDF({ tiendas, aliado, email, filters }) {
  const fecha = new Date().toLocaleDateString('es-CO', { day:'2-digit', month:'long', year:'numeric' })
  const activeFilters = Object.entries(filters || {}).filter(([, v]) => v)

  const totalGMV     = tiendas.reduce((s, t) => s + (Number(t.gmv_l4w_usd) || 0), 0)
  const totalOrdenes = tiendas.reduce((s, t) => s + (Number(t.ordenes_l4w_hoy) || 0), 0)
  const avgAVA       = tiendas.length ? (tiendas.reduce((s, t) => s + (Number(t.ava_l4w) || 0), 0) / tiendas.length) : 0

  const chunks = []
  for (let i = 0; i < tiendas.length; i += 20) chunks.push(tiendas.slice(i, i + 20))
  if (chunks.length === 0) chunks.push([])

  return (
    <Document title={`Reporte Tiendas ${fecha}`} author="Store Variables Dashboard">
      {chunks.map((chunk, pageIdx) => (
        <Page key={pageIdx} size="A4" orientation="landscape" style={S.page}>
          {pageIdx === 0 && (
            <View style={S.header}>
              <View style={S.headerTop}>
                <View>
                  <Text style={S.title}>Reporte de Tiendas</Text>
                  <Text style={S.subtitle}>Store Variables Dashboard · {fecha}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ fontSize: 8, color: '#6B7280' }}>Generado para:</Text>
                  <Text style={{ fontSize: 11, fontFamily: 'Helvetica-Bold', color: '#111827' }}>{aliado || 'Aliado'}</Text>
                  {email ? <Text style={{ fontSize: 8, color: '#6B7280' }}>{email}</Text> : null}
                </View>
              </View>
              {activeFilters.length > 0 && (
                <View style={S.filtersRow}>
                  <Text style={{ fontSize: 8, color: '#6B7280', marginRight: 4 }}>Filtros:</Text>
                  {activeFilters.map(([k, v]) => (
                    <View key={k} style={S.filterBadge}>
                      <Text style={S.filterText}>{k}: {v}</Text>
                    </View>
                  ))}
                </View>
              )}
              <View style={S.statsRow}>
                <View style={S.statBox}>
                  <Text style={S.statNum}>{tiendas.length}</Text>
                  <Text style={S.statLabel}>Tiendas en reporte</Text>
                </View>
                <View style={S.statBox}>
                  <Text style={S.statNum}>{totalOrdenes.toLocaleString()}</Text>
                  <Text style={S.statLabel}>Órdenes L4W totales</Text>
                </View>
                <View style={S.statBox}>
                  <Text style={S.statNum}>${totalGMV.toFixed(0)}</Text>
                  <Text style={S.statLabel}>GMV L4W USD total</Text>
                </View>
                <View style={S.statBox}>
                  <Text style={S.statNum}>{(avgAVA * 100).toFixed(1)}%</Text>
                  <Text style={S.statLabel}>AVA L4W promedio</Text>
                </View>
              </View>
            </View>
          )}
          <View style={S.table}>
            <View style={S.thead}>
              {COLS.map(col => (
                <Text key={col.key} style={[S.th, { width: col.w }]}>{col.label}</Text>
              ))}
            </View>
            {chunk.map((t, i) => (
              <View key={t.id || i} style={i % 2 === 0 ? S.tr : S.trAlt}>
                {COLS.map(col => (
                  <Cell key={col.key} col={col} value={t[col.key]} />
                ))}
              </View>
            ))}
          </View>
          <View style={S.footer} fixed>
            <Text style={S.footerText}>Store Variables Dashboard · Confidencial</Text>
            <Text style={S.footerText} render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
          </View>
        </Page>
      ))}
    </Document>
  )
}