import { createClient } from '@/lib/supabase/server'
import { getAuthUser } from '@/lib/auth'
import { NextResponse } from 'next/server'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { user, error } = await getAuthUser()
  if (!user) return error

  const { id } = await params
  const { statut } = await request.json()
  const supabase = await createClient()

  if (!['libre', 'occupé'].includes(statut)) {
    return NextResponse.json(
      { error: 'Statut invalide' },
      { status: 400 }
    )
  }

  const { data, error: dbError } = await supabase
    .from('salles')
    .update({ statut })
    .eq('id', id)
    .select()
    .single()

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 })
  }

  return NextResponse.json({ salle: data }, { status: 200 })
}