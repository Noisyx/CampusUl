import { createClient } from '@/lib/supabase/server'
import { getAuthUser } from '@/lib/auth'
import { NextResponse } from 'next/server'

export async function GET() {
  const { user, error } = await getAuthUser()
  if (!user) return error

  const supabase = await createClient()

  const { data, error: dbError } = await supabase
    .from('signalements')
    .select(`
      *,
      profils (
        nom,
        prenom,
        filiere,
        niveau
      )
    `)
    .order('created_at', { ascending: false })
    .limit(20)

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 })
  }

  return NextResponse.json({ signalements: data }, { status: 200 })
}

export async function POST(request: Request) {
  const { user, error } = await getAuthUser()
  if (!user) return error

  const { contenu } = await request.json()
  const supabase = await createClient()

  if (!contenu || contenu.trim() === '') {
    return NextResponse.json(
      { error: 'Le contenu est obligatoire' },
      { status: 400 }
    )
  }

  if (contenu.length > 200) {
    return NextResponse.json(
      { error: 'Maximum 200 caractères' },
      { status: 400 }
    )
  }

  const { data, error: dbError } = await supabase
    .from('signalements')
    .insert({
      etudiant_id: user.id,
      contenu: contenu.trim()
    })
    .select(`
      *,
      profils (
        nom,
        prenom,
        filiere,
        niveau
      )
    `)
    .single()

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 })
  }

  return NextResponse.json({ signalement: data }, { status: 201 })
}