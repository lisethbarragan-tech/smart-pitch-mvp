import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'

export async function GET(request) {
  const { searchParams } = new URL(request.url)

  const city     = searchParams.get('city')
  const zone     = searchParams.get('zone')
  const canal    = searchParams.get('canal')
  const aging    = searchParams.get('aging')
  const farmer   = searchParams.get('farmer')
  const category = searchParams.get('category')
  const search   = searchParams.get('search')

  let query = supabase.from('tiendas').select('*').order('store_name')

  if (city)     query = query.eq('store_city', city)
  if (zone)     query = query.eq('ops_zone', zone)
  if (canal)    query = query.eq('canal', canal)
  if (aging)    query = query.eq('aging', aging)
  if (farmer)   query = query.eq('farmer', farmer)
  if (category) query = query.eq('brand_category', category)
  if (search)   query = query.ilike('store_name', `%${search}%`)

  const { data, error } = await query

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}