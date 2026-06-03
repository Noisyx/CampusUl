import { createClient } from '@/lib/supabase/server'
import { getAuthUser } from '@/lib/auth'
import { NextResponse } from 'next/server'

export async function PATCH(request: Request) {
  const { user, error } = await getAuthUser()
  if (!user) return error

  const supabase = await createClient()
  const { nom, prenom, filiere, niveau } = await request.json()

  const { data, error: dbError } = await supabase
    .from('profils')
    .update({ nom, prenom, filiere, niveau })
    .eq('id', user.id)
    .select()
    .single()

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 })
  }

  return NextResponse.json({ profil: data }, { status: 200 })
}