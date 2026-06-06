import { createClient } from '@/lib/supabase/server'
import { getAuthUser } from '@/lib/auth'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  // Vérifier que l'utilisateur est connecté
  const { user, error } = await getAuthUser()
  if (!user) return error

  const { searchParams } = new URL(request.url)

  // Paramètres de filtrage optionnels
  const filiere = searchParams.get('filiere')
  const niveau = searchParams.get('niveau')
  const search = searchParams.get('search') // Recherche par nom ou prénom

  const supabase = await createClient()

  let query = supabase
    .from('profils')
    .select('id, nom, prenom, filiere, niveau, campus_coins, created_at')
    .order('prenom') // Trier par prénom alphabétiquement

  // Filtrer par filière si fourni
  if (filiere) {
    query = query.eq('filiere', filiere)
  }

  // Filtrer par niveau si fourni
  if (niveau) {
    query = query.eq('niveau', niveau)
  }

  // Recherche par nom ou prénom (insensible à la casse)
  if (search && search.trim() !== '') {
    query = query.or(
      `nom.ilike.%${search}%,prenom.ilike.%${search}%`
    )
  }

  const { data, error: dbError } = await query

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 })
  }

  return NextResponse.json({ etudiants: data }, { status: 200 })
}