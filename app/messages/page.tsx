'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Conversation } from '@/types'

export default function MessagesPage() {
  const router = useRouter()

  // Liste des conversations
  const [conversations, setConversations] = useState<Conversation[]>([])

  // État de chargement
  const [chargement, setChargement] = useState(true)

  // Charger les conversations au montage
  useEffect(() => {
    const chargerConversations = async () => {
      const res = await fetch('/api/messages')
      const data = await res.json()

      if (!res.ok) {
        router.push('/auth/login')
        return
      }

      setConversations(data.conversations)
      setChargement(false)
    }

    chargerConversations()
  }, [router])

  // Formater la date du dernier message
  const formaterDate = (date: string) => {
    const d = new Date(date)
    const maintenant = new Date()
    const diff = maintenant.getTime() - d.getTime()
    const minutes = Math.floor(diff / 60000)
    const heures = Math.floor(diff / 3600000)
    const jours = Math.floor(diff / 86400000)

    if (minutes < 1) return "à l'instant"
    if (minutes < 60) return `il y a ${minutes} min`
    if (heures < 24) return `il y a ${heures}h`
    return `il y a ${jours}j`
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#F8F9FA',
      paddingBottom: '5rem'
    }}>

      {/* Header */}
      <header style={{
        backgroundColor: 'white',
        padding: '1.25rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        position: 'sticky',
        top: 0,
        zIndex: 10
      }}>
        <button
          onClick={() => router.push('/')}
          style={{
            background: 'none', border: 'none',
            fontSize: '1.5rem', cursor: 'pointer', color: '#006400'
          }}
        >
          ←
        </button>

        <h1 style={{ color: '#006400', fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>
          Messages
        </h1>

        {/* Bouton nouvelle conversation — navigue vers le trombinoscope */}
        <button
          onClick={() => router.push('/etudiants')}
          style={{
            background: 'none', border: 'none',
            fontSize: '1.5rem', cursor: 'pointer', color: '#006400'
          }}
          title="Nouvelle conversation"
        >
          ✏️
        </button>
      </header>

      <div style={{ padding: '1rem', maxWidth: '480px', margin: '0 auto' }}>

        {/* Chargement */}
        {chargement ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#888' }}>
            Chargement...
          </div>

        ) : conversations.length === 0 ? (
          // Aucune conversation
          <div style={{
            textAlign: 'center', padding: '3rem',
            backgroundColor: 'white', borderRadius: '16px',
            marginTop: '1rem', color: '#888'
          }}>
            <p style={{ fontSize: '2rem', margin: '0 0 0.5rem' }}>💬</p>
            <p style={{ margin: '0 0 1rem' }}>Aucune conversation</p>
            <button
              onClick={() => router.push('/etudiants')}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#006400', color: 'white',
                border: 'none', borderRadius: '25px',
                fontSize: '0.9rem', cursor: 'pointer'
              }}
            >
              Trouver un étudiant
            </button>
          </div>

        ) : (
          // Liste des conversations
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
            {conversations.map((conv, index) => (
              <div
                key={index}
                onClick={() => router.push(`/messages/${conv.avec.id}`)}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '16px',
                  padding: '1rem 1.25rem',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  cursor: 'pointer',
                  // Mettre en évidence si messages non lus
                  borderLeft: conv.nonLus > 0 ? '3px solid #006400' : '3px solid transparent'
                }}
              >
                {/* Avatar avec initiales */}
                <div style={{
                  width: '50px', height: '50px',
                  borderRadius: '50%', backgroundColor: '#006400',
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'center', flexShrink: 0,
                  fontSize: '1.1rem', color: 'white', fontWeight: 'bold'
                }}>
                  {conv.avec.prenom?.[0]}{conv.avec.nom?.[0]}
                </div>

                {/* Infos conversation */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={{
                      margin: 0, fontWeight: conv.nonLus > 0 ? '700' : '600',
                      fontSize: '0.95rem', color: '#1a1a1a'
                    }}>
                      {conv.avec.prenom} {conv.avec.nom}
                    </p>
                    {/* Date du dernier message */}
                    <span style={{ fontSize: '0.75rem', color: '#888', flexShrink: 0 }}>
                      {formaterDate(conv.dernierMessage.created_at)}
                    </span>
                  </div>

                  <p style={{
                    margin: '0.2rem 0 0',
                    fontSize: '0.85rem',
                    color: conv.nonLus > 0 ? '#1a1a1a' : '#888',
                    fontWeight: conv.nonLus > 0 ? '600' : 'normal',
                    // Tronquer le texte si trop long
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis'
                  }}>
                    {conv.dernierMessage.contenu}
                  </p>
                </div>

                {/* Badge messages non lus */}
                {conv.nonLus > 0 && (
                  <div style={{
                    backgroundColor: '#006400',
                    color: 'white',
                    borderRadius: '50%',
                    width: '22px', height: '22px',
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem', fontWeight: 'bold',
                    flexShrink: 0
                  }}>
                    {conv.nonLus}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom navbar */}
      <nav style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        height: '5rem', backgroundColor: 'white',
        display: 'flex', justifyContent: 'space-around',
        alignItems: 'center', borderTop: '1px solid #E5E7EB',
        boxShadow: '0 -2px 8px rgba(0,0,0,0.06)'
      }}>
        <button onClick={() => router.push('/')} style={navBtnStyle}>🏠</button>
        <button onClick={() => router.push('/')} style={navBtnStyle}>🗺️</button>
        {/* Messages — page active */}
        <button style={{ ...navBtnStyle, borderTop: '2px solid #006400' }}>💬</button>
        <button onClick={() => router.push('/profil')} style={navBtnStyle}>👤</button>
      </nav>
    </div>
  )
}

const navBtnStyle: React.CSSProperties = {
  background: 'none', border: 'none',
  fontSize: '1.5rem', cursor: 'pointer',
  padding: '0.5rem'
}