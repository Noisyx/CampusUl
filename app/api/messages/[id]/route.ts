import { createClient } from '@/lib/supabase/server'
import { getAuthUser } from '@/lib/auth'
import { NextResponse } from 'next/server'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
    console.log('1. Début GET messages') // 👈

  // Vérifier que l'utilisateur est connecté
  const { user, error } = await getAuthUser()
    console.log('2. User:', user?.id, 'Error:', error) // 👈

  if (!user) return error

  // id = l'id de l'autre personne dans la conversation
  const { id: autrePersonneId } = await params
  const supabase = await createClient()
  console.log('3. Supabase client créé') // 👈

  // Récupérer tous les messages échangés avec cette personne
  const { data, error: dbError } = await supabase
  .from('messages')
  .select(`
    id,
    contenu,
    lu,
    created_at,
    expediteur_id,
    destinataire_id,
    expediteur:profils!messages_expediteur_fkey (
      id, nom, prenom, filiere, niveau
    ),
    destinataire:profils!messages_destinataire_fkey (
      id, nom, prenom, filiere, niveau
    )
  `)
  .or(`expediteur_id.eq.${user.id},destinataire_id.eq.${user.id}`)
  .order('created_at', { ascending: false })

  if (dbError) {
      console.error('[GET /api/messages] DB Error:', dbError) // 👈
    return NextResponse.json({ error: dbError.message }, { status: 500 })
  }

  // Marquer les messages reçus comme lus
  await supabase
    .from('messages')
    .update({ lu: true })
    .eq('destinataire_id', user.id)
    .eq('expediteur_id', autrePersonneId)
    .eq('lu', false)

  return NextResponse.json({ messages: data }, { status: 200 })
}