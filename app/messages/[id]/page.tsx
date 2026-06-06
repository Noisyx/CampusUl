'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import type { Message } from '@/types'

export default function ConversationPage() {
  const router = useRouter()
  const params = useParams()

  // Id de l'autre personne dans la conversation
  const autrePersonneId = params.id as string

  // Messages de la conversation
  const [messages, setMessages] = useState<Message[]>([])

  // Profil de l'autre personne
  const [autrePersonne, setAutrePersonne] = useState<{
    nom: string
    prenom: string
    filiere: string
    niveau: string
  } | null>(null)

  // Id de l'utilisateur connecté
  const [monId, setMonId] = useState<string>('')

  // Contenu du message en cours de rédaction
  const [contenu, setContenu] = useState('')

  // État d'envoi
  const [envoi, setEnvoi] = useState(false)

  // Chargement
  const [chargement, setChargement] = useState(true)

  // Référence vers le bas de la liste pour auto-scroll
  const basRef = useRef<HTMLDivElement>(null)

  // Charger les messages et le profil de l'autre personne
  useEffect(() => {
    const charger = async () => {
      // Charger le profil de l'autre personne
      const resProfil = await fetch(`/api/profils/${autrePersonneId}`)
      const dataProfil = await resProfil.json()
      if (resProfil.ok) setAutrePersonne(dataProfil.profil)

      // Charger mon profil pour avoir mon id
      const resMoi = await fetch('/api/profils/me')
      const dataMoi = await resMoi.json()
      if (resMoi.ok) setMonId(dataMoi.profil.id)

      // Charger les messages de la conversation
      // Cette API marque aussi les messages comme lus automatiquement
      const resMessages = await fetch(`/api/messages/${autrePersonneId}`)
      const dataMessages = await resMessages.json()
      if (resMessages.ok) setMessages(dataMessages.messages)

      setChargement(false)
    }

    charger()
  }, [autrePersonneId])

  // Scroll automatique vers le bas quand de nouveaux messages arrivent
  useEffect(() => {
    basRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Envoyer un message
  const envoyerMessage = async () => {
    if (!contenu.trim() || envoi) return
    setEnvoi(true)

    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destinataire_id: autrePersonneId,
        contenu: contenu.trim()
      })
    })

    const data = await res.json()

    if (res.ok) {
      // Ajouter le message à la liste sans recharger
      setMessages(prev => [...prev, data.message])
      setContenu('')
    }

    setEnvoi(false)
  }

  // Envoyer avec la touche Entrée
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      envoyerMessage()
    }
  }

  // Formater l'heure d'un message
  const formaterHeure = (date: string) => {
    return new Date(date).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: '#F8F9FA'
    }}>

      {/* Header */}
      <header style={{
        backgroundColor: 'white',
        padding: '1rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        flexShrink: 0
      }}>
        {/* Bouton retour */}
        <button
          onClick={() => router.push('/messages')}
          style={{
            background: 'none', border: 'none',
            fontSize: '1.5rem', cursor: 'pointer', color: '#006400'
          }}
        >
          ←
        </button>

        {/* Avatar */}
        <div style={{
          width: '40px', height: '40px',
          borderRadius: '50%', backgroundColor: '#006400',
          display: 'flex', alignItems: 'center',
          justifyContent: 'center', flexShrink: 0,
          fontSize: '0.9rem', color: 'white', fontWeight: 'bold'
        }}>
          {autrePersonne?.prenom?.[0]}{autrePersonne?.nom?.[0]}
        </div>

        {/* Nom + filière */}
        <div>
          <p style={{ margin: 0, fontWeight: '700', fontSize: '1rem', color: '#1a1a1a' }}>
            {autrePersonne?.prenom} {autrePersonne?.nom}
          </p>
          <p style={{ margin: 0, fontSize: '0.8rem', color: '#888' }}>
            {autrePersonne?.filiere} • {autrePersonne?.niveau}
          </p>
        </div>
      </header>

      {/* Zone messages — scrollable */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem'
      }}>
        {chargement ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#888' }}>
            Chargement...
          </div>
        ) : messages.length === 0 ? (
          // Aucun message
          <div style={{ textAlign: 'center', padding: '3rem', color: '#888' }}>
            <p style={{ fontSize: '2rem' }}>👋</p>
            <p>Envoie le premier message !</p>
          </div>
        ) : (
          messages.map(msg => {
            // Détecter si c'est mon message ou celui de l'autre
            const estMoi = msg.expediteur_id === monId

            return (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  justifyContent: estMoi ? 'flex-end' : 'flex-start'
                }}
              >
                <div style={{
                  maxWidth: '75%',
                  padding: '0.6rem 1rem',
                  borderRadius: estMoi
                    ? '18px 18px 4px 18px'  // Bulle droite
                    : '18px 18px 18px 4px', // Bulle gauche
                  backgroundColor: estMoi ? '#006400' : 'white',
                  color: estMoi ? 'white' : '#1a1a1a',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)'
                }}>
                  <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.4 }}>
                    {msg.contenu}
                  </p>
                  {/* Heure du message */}
                  <p style={{
                    margin: '0.25rem 0 0',
                    fontSize: '0.7rem',
                    color: estMoi ? 'rgba(255,255,255,0.7)' : '#aaa',
                    textAlign: 'right'
                  }}>
                    {formaterHeure(msg.created_at)}
                    {/* Indicateur lu/non lu pour mes messages */}
                    {estMoi && (
                      <span style={{ marginLeft: '0.25rem' }}>
                        {msg.lu ? ' ✓✓' : ' ✓'}
                      </span>
                    )}
                  </p>
                </div>
              </div>
            )
          })
        )}

        {/* Élément invisible pour le scroll automatique */}
        <div ref={basRef} />
      </div>

      {/* Zone de saisie — fixée en bas */}
      <div style={{
        backgroundColor: 'white',
        padding: '0.75rem 1rem',
        borderTop: '1px solid #E5E7EB',
        display: 'flex',
        gap: '0.75rem',
        alignItems: 'center',
        flexShrink: 0
      }}>
        <input
          type="text"
          value={contenu}
          onChange={e => setContenu(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Écrire un message..."
          maxLength={500}
          style={{
            flex: 1,
            padding: '0.75rem 1rem',
            border: '1px solid #E5E7EB',
            borderRadius: '25px',
            fontSize: '0.9rem',
            outline: 'none',
            backgroundColor: '#F8F9FA'
          }}
        />

        {/* Bouton envoyer */}
        <button
          onClick={envoyerMessage}
          disabled={envoi || !contenu.trim()}
          style={{
            width: '44px', height: '44px',
            borderRadius: '50%',
            backgroundColor: contenu.trim() ? '#006400' : '#E5E7EB',
            border: 'none', cursor: contenu.trim() ? 'pointer' : 'not-allowed',
            display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '1.2rem',
            flexShrink: 0, transition: 'background-color 0.2s'
          }}
        >
          {envoi ? '...' : '➤'}
        </button>
      </div>
    </div>
  )
}