import { createClient } from '@/lib/supabase/server'
import { getAuthUser } from '@/lib/auth'
import { NextResponse } from 'next/server'

export async function GET() {
  // Vérifier que l'utilisateur est connecté
  const { user, error } = await getAuthUser()
  if (!user) return error

  const supabase = await createClient()

  // Récupérer toutes les conversations de l'utilisateur connecté
  // Une conversation = les messages échangés avec une personne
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
    return NextResponse.json({ error: dbError.message }, { status: 500 })
  }

  // Regrouper les messages par conversation
  // Chaque conversation est identifiée par l'autre personne
  const conversations = new Map()

  data?.forEach(message => {
    // L'autre personne dans la conversation
    const autrePersonne =
      message.expediteur_id === user.id
        ? message.destinataire
        : message.expediteur

    const autreId =
      message.expediteur_id === user.id
        ? message.destinataire_id
        : message.expediteur_id

    // Si la conversation n'existe pas encore, la créer
    if (!conversations.has(autreId)) {
      conversations.set(autreId, {
        avec: autrePersonne,       // Profil de l'autre personne
        dernierMessage: message,   // Dernier message de la conversation
        nonLus: 0                  // Compteur de messages non lus
      })
    }

    // Compter les messages non lus reçus
    if (!message.lu && message.destinataire_id === user.id) {
      const conv = conversations.get(autreId)
      conv.nonLus += 1
    }
  })

  return NextResponse.json({
    conversations: Array.from(conversations.values())
  }, { status: 200 })
}

export async function POST(request: Request) {
  // Vérifier que l'utilisateur est connecté
  const { user, error } = await getAuthUser()
  if (!user) return error

  const { destinataire_id, contenu } = await request.json()
  const supabase = await createClient()

  // Validation du contenu
  if (!contenu || contenu.trim() === '') {
    return NextResponse.json(
      { error: 'Le message ne peut pas être vide' },
      { status: 400 }
    )
  }

  if (contenu.length > 500) {
    return NextResponse.json(
      { error: 'Message trop long (max 500 caractères)' },
      { status: 400 }
    )
  }

  // On ne peut pas s'envoyer un message à soi-même
  if (destinataire_id === user.id) {
    return NextResponse.json(
      { error: 'Vous ne pouvez pas vous envoyer un message' },
      { status: 400 }
    )
  }

  const { data, error: dbError } = await supabase
  .from('messages')
  .insert({
    expediteur_id: user.id,
    destinataire_id,
    contenu: contenu.trim()
  })
  .select(`
    id,
    contenu,
    lu,
    created_at,
    expediteur_id,
    destinataire_id,
    expediteur:profils!messages_expediteur_fkey (
      id, nom, prenom
    ),
    destinataire:profils!messages_destinataire_fkey (
      id, nom, prenom
    )
  `)
  .single()

  if (dbError) {
    console.error('Erreur messages:', dbError) // 👈 ajoute ça
    return NextResponse.json({ error: dbError.message }, { status: 500 })
  }

  return NextResponse.json({ message: data }, { status: 201 })
}