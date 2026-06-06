import { createClient } from '@/lib/supabase/server'
import { getAuthUser } from '@/lib/auth'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { user, error } = await getAuthUser()
  if (!user) return error

  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type')
  const search = searchParams.get('search')

  const supabase = await createClient()

  let query = supabase
    .from('salles')
    .select('*')
    .order('nom')

  // Filtrer par type si fourni
  if (type && type !== 'tout') {
    query = query.eq('type', type)
  }

  // Recherche par nom si fourni (insensible à la casse)
  if (search && search.trim() !== '') {
    query = query.ilike('nom', `%${search}%`)
  }

  const { data, error: dbError } = await query

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 })
  }

  return NextResponse.json({ salles: data }, { status: 200 })
}