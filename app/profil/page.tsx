'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

// Type pour le profil étudiant
type Profil = {
  id: string
  nom: string
  prenom: string
  filiere: string
  niveau: string
  campus_coins: number
  created_at: string
}

export default function ProfilPage() {
  const router = useRouter()

  // État pour stocker le profil récupéré depuis l'API
  const [profil, setProfil] = useState<Profil | null>(null)

  // État pour afficher un message de chargement
  const [chargement, setChargement] = useState(true)

  // État pour gérer le mode édition
  const [modeEdition, setModeEdition] = useState(false)

  // État pour le formulaire de modification
  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    filiere: '',
    niveau: ''
  })

  // État pour les messages d'erreur ou de succès
  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState('')
  const [sauvegarde, setSauvegarde] = useState(false)

  const FILIERES = [
    'Informatique', 'Mathématiques', 'Physique', 'Chimie',
    'Biologie', 'Droit', 'Économie', 'Lettres', "Sciences de l'éducation"
  ]

  const NIVEAUX = ['L1', 'L2', 'L3', 'Master 1', 'Master 2']

  // Charger le profil au montage du composant
  useEffect(() => {
    const fetchProfil = async () => {
      const res = await fetch('/api/profils/me')
      const data = await res.json()

      if (!res.ok) {
        // Si non authentifié, rediriger vers le login
        router.push('/auth/login')
        return
      }

      // Stocker le profil dans l'état
      setProfil(data.profil)

      // Pré-remplir le formulaire avec les données actuelles
      setForm({
        nom: data.profil.nom,
        prenom: data.profil.prenom,
        filiere: data.profil.filiere,
        niveau: data.profil.niveau
      })

      setChargement(false)
    }

    fetchProfil()
  }, [router])

  // Gérer les changements dans le formulaire
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // Sauvegarder les modifications du profil
  const sauvegarderProfil = async () => {
    setSauvegarde(true)
    setErreur('')
    setMessage('')

    const res = await fetch('/api/profils/me/update', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })

    const data = await res.json()

    if (!res.ok) {
      setErreur(data.error)
    } else {
      // Mettre à jour le profil affiché avec les nouvelles données
      setProfil(data.profil)
      setMessage('Profil mis à jour avec succès !')
      setModeEdition(false)
    }

    setSauvegarde(false)
  }

  // Déconnecter l'étudiant
  const seDeconnecter = async () => {
    await fetch('/auth/sign-out', { method: 'POST' })
    router.push('/auth/login')
    router.refresh()
  }

  // Afficher un écran de chargement pendant la récupération du profil
  if (chargement) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F8F9FA'
      }}>
        <p style={{ color: '#666', fontSize: '1rem' }}>
          Chargement du profil...
        </p>
      </div>
    )
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#F8F9FA',
      paddingBottom: '5rem' // Espace pour la bottom navbar
    }}>

      {/* Header */}
      <header style={{
        backgroundColor: 'white',
        padding: '1.25rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)'
      }}>
        {/* Bouton retour */}
        <button
          onClick={() => router.push('/')}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '1.5rem',
            cursor: 'pointer',
            color: '#006400'
          }}
        >
          ←
        </button>

        <h1 style={{ color: '#006400', fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>
          Campus<span style={{ color: '#FFD700' }}>UL</span>
        </h1>

        {/* Bouton déconnexion */}
        <button
          onClick={seDeconnecter}
          style={{
            background: 'none',
            border: '1px solid #DC2626',
            color: '#DC2626',
            padding: '0.25rem 0.75rem',
            borderRadius: '20px',
            fontSize: '0.8rem',
            cursor: 'pointer'
          }}
        >
          Quitter
        </button>
      </header>

      <div style={{ padding: '1.5rem', maxWidth: '480px', margin: '0 auto' }}>

        {/* Avatar + nom */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '2rem',
          textAlign: 'center',
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          marginBottom: '1rem'
        }}>
          {/* Avatar avec initiales */}
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            backgroundColor: '#006400',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem',
            fontSize: '1.8rem',
            color: 'white',
            fontWeight: 'bold'
          }}>
            {/* Afficher les initiales du prénom et du nom */}
            {profil?.prenom?.[0]}{profil?.nom?.[0]}
          </div>

          <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.4rem', color: '#1a1a1a' }}>
            {profil?.prenom} {profil?.nom}
          </h2>

          <p style={{ color: '#666', margin: '0 0 1rem', fontSize: '0.9rem' }}>
            {profil?.filiere} • {profil?.niveau}
          </p>

          {/* Badge CampusCoins */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            backgroundColor: '#FFFDE7',
            border: '1px solid #FFD700',
            borderRadius: '20px',
            padding: '0.4rem 1rem',
            fontSize: '0.9rem',
            fontWeight: '600',
            color: '#B8860B'
          }}>
            🪙 {profil?.campus_coins} CampusCoins
          </div>
        </div>

        {/* Infos détaillées */}
        {!modeEdition ? (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '1.5rem',
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
            marginBottom: '1rem'
          }}>
            <h3 style={{ color: '#006400', marginTop: 0, marginBottom: '1rem', fontSize: '1rem' }}>
              Informations
            </h3>

            {/* Ligne d'info réutilisable */}
            {[
              { label: 'Prénom', valeur: profil?.prenom },
              { label: 'Nom', valeur: profil?.nom },
              { label: 'Filière', valeur: profil?.filiere },
              { label: 'Niveau', valeur: profil?.niveau },
              { label: 'Membre depuis', valeur: new Date(profil?.created_at || '').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) }
            ].map(item => (
              <div key={item.label} style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '0.75rem 0',
                borderBottom: '1px solid #F0F0F0'
              }}>
                <span style={{ color: '#888', fontSize: '0.9rem' }}>{item.label}</span>
                <span style={{ color: '#1a1a1a', fontSize: '0.9rem', fontWeight: '500' }}>{item.valeur}</span>
              </div>
            ))}

            {/* Bouton passer en mode édition */}
            <button
              onClick={() => setModeEdition(true)}
              style={{
                width: '100%',
                marginTop: '1.5rem',
                padding: '0.875rem',
                backgroundColor: '#006400',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '1rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              ✏️ Modifier le profil
            </button>
          </div>
        ) : (
          // Formulaire de modification
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '1.5rem',
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
            marginBottom: '1rem'
          }}>
            <h3 style={{ color: '#006400', marginTop: 0, marginBottom: '1rem', fontSize: '1rem' }}>
              Modifier le profil
            </h3>

            {/* Champs nom et prénom côte à côte */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Nom</label>
                <input
                  name="nom"
                  value={form.nom}
                  onChange={handleChange}
                  style={inputStyle}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Prénom</label>
                <input
                  name="prenom"
                  value={form.prenom}
                  onChange={handleChange}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Filière */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Filière</label>
              <select name="filiere" value={form.filiere} onChange={handleChange} style={inputStyle}>
                {FILIERES.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>

            {/* Niveau */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={labelStyle}>Niveau</label>
              <select name="niveau" value={form.niveau} onChange={handleChange} style={inputStyle}>
                {NIVEAUX.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>

            {/* Messages erreur / succès */}
            {erreur && (
              <div style={{
                backgroundColor: '#FEE2E2', color: '#DC2626',
                padding: '0.75rem', borderRadius: '8px',
                marginBottom: '1rem', fontSize: '0.875rem'
              }}>
                {erreur}
              </div>
            )}

            {message && (
              <div style={{
                backgroundColor: '#DCFCE7', color: '#16A34A',
                padding: '0.75rem', borderRadius: '8px',
                marginBottom: '1rem', fontSize: '0.875rem'
              }}>
                {message}
              </div>
            )}

            {/* Boutons sauvegarder / annuler */}
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                onClick={() => setModeEdition(false)}
                style={{
                  flex: 1, padding: '0.875rem',
                  backgroundColor: 'white', color: '#666',
                  border: '1px solid #D1D5DB', borderRadius: '8px',
                  fontSize: '1rem', cursor: 'pointer'
                }}
              >
                Annuler
              </button>
              <button
                onClick={sauvegarderProfil}
                disabled={sauvegarde}
                style={{
                  flex: 1, padding: '0.875rem',
                  backgroundColor: sauvegarde ? '#4a9e4a' : '#006400',
                  color: 'white', border: 'none', borderRadius: '8px',
                  fontSize: '1rem', fontWeight: '600',
                  cursor: sauvegarde ? 'not-allowed' : 'pointer'
                }}
              >
                {sauvegarde ? 'Sauvegarde...' : 'Sauvegarder'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Styles réutilisables pour les labels et inputs
const labelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: '0.375rem',
  fontSize: '0.875rem',
  fontWeight: '500',
  color: '#374151'
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.75rem',
  border: '1px solid #D1D5DB',
  borderRadius: '8px',
  fontSize: '0.875rem',
  outline: 'none',
  boxSizing: 'border-box',
  backgroundColor: 'white'
}