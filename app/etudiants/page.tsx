'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    HomeIcon,
    MapIcon,
    MessageSquareIcon,
    UserIcon,
  } from 'lucide-react'

// Import du type Etudiant
import type { Etudiant } from '@/types'

// Listes des filières et niveaux pour les filtres
const FILIERES = [
  'Informatique', 'Mathématiques', 'Physique', 'Chimie',
  'Biologie', 'Droit', 'Économie', 'Lettres', "Sciences de l'éducation"
]

const NIVEAUX = ['L1', 'L2', 'L3', 'Master 1', 'Master 2']

export default function EtudiantsPage() {
  const router = useRouter()

  // Liste des étudiants récupérés depuis l'API
  const [etudiants, setEtudiants] = useState<Etudiant[]>([])

  // États des filtres
  const [search, setSearch] = useState('')
  const [filiere, setFiliere] = useState('')
  const [niveau, setNiveau] = useState('')

  // État de chargement
  const [chargement, setChargement] = useState(true)

  // Construire l'URL avec les paramètres de filtrage
  const construireUrl = (s: string, f: string, n: string) => {
    const params = new URLSearchParams()
    if (s.trim()) params.set('search', s)
    if (f) params.set('filiere', f)
    if (n) params.set('niveau', n)
    const query = params.toString()
    return `/api/etudiants${query ? `?${query}` : ''}`
  }

  // Charger les étudiants depuis l'API
  const chargerEtudiants = async (s = search, f = filiere, n = niveau) => {
    setChargement(true)
    const res = await fetch(construireUrl(s, f, n))
    const data = await res.json()

    if (!res.ok) {
      // Si non authentifié, rediriger vers login
      router.push('/auth/login')
      return
    }

    setEtudiants(data.etudiants)
    setChargement(false)
  }

  // Chargement initial
  useEffect(() => {
    chargerEtudiants()
  }, [])

  // Recharger quand les filtres changent
  const handleSearch = (valeur: string) => {
    setSearch(valeur)
    chargerEtudiants(valeur, filiere, niveau)
  }

  const handleFiliere = (valeur: string) => {
    setFiliere(valeur)
    chargerEtudiants(search, valeur, niveau)
  }

  const handleNiveau = (valeur: string) => {
    setNiveau(valeur)
    chargerEtudiants(search, filiere, valeur)
  }

  // Réinitialiser tous les filtres
  const reinitialiser = () => {
    setSearch('')
    setFiliere('')
    setNiveau('')
    chargerEtudiants('', '', '')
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
          Campus<span style={{ color: '#FFD700' }}>UL</span>
        </h1>

        {/* Compteur d'étudiants trouvés */}
        <span style={{ color: '#888', fontSize: '0.85rem' }}>
          {etudiants.length} étudiant{etudiants.length > 1 ? 's' : ''}
        </span>
      </header>

      <div style={{ padding: '1.5rem', maxWidth: '480px', margin: '0 auto' }}>

        {/* Titre */}
        <h2 style={{ color: '#1a1a1a', marginTop: 0, marginBottom: '1rem' }}>
          👥 Trombinoscope
        </h2>

        {/* Barre de recherche */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor: 'white',
          borderRadius: '25px',
          padding: '0.6rem 1rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          marginBottom: '1rem',
          gap: '0.5rem'
        }}>
          <span style={{ color: '#888' }}>🔍</span>
          <input
            type="text"
            value={search}
            onChange={e => handleSearch(e.target.value)}
            placeholder="Rechercher un étudiant..."
            style={{
              flex: 1, border: 'none', outline: 'none',
              fontSize: '0.9rem', backgroundColor: 'transparent'
            }}
          />
          {/* Bouton effacer la recherche */}
          {search && (
            <button
              onClick={() => handleSearch('')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888' }}
            >
              ✕
            </button>
          )}
        </div>

        {/* Filtres filière et niveau */}
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>

          {/* Filtre filière */}
          <select
            value={filiere}
            onChange={e => handleFiliere(e.target.value)}
            style={{
              flex: 1, padding: '0.6rem 0.75rem',
              border: '1px solid #D1D5DB', borderRadius: '8px',
              fontSize: '0.85rem', outline: 'none',
              backgroundColor: filiere ? '#E8F5E9' : 'white',
              color: filiere ? '#006400' : '#888'
            }}
          >
            <option value="">Toutes les filières</option>
            {FILIERES.map(f => <option key={f} value={f}>{f}</option>)}
          </select>

          {/* Filtre niveau */}
          <select
            value={niveau}
            onChange={e => handleNiveau(e.target.value)}
            style={{
              flex: 1, padding: '0.6rem 0.75rem',
              border: '1px solid #D1D5DB', borderRadius: '8px',
              fontSize: '0.85rem', outline: 'none',
              backgroundColor: niveau ? '#E8F5E9' : 'white',
              color: niveau ? '#006400' : '#888'
            }}
          >
            <option value="">Tous les niveaux</option>
            {NIVEAUX.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>

        {/* Bouton réinitialiser — visible seulement si un filtre est actif */}
        {(search || filiere || niveau) && (
          <button
            onClick={reinitialiser}
            style={{
              width: '100%', padding: '0.5rem',
              backgroundColor: 'transparent',
              border: '1px solid #D1D5DB',
              borderRadius: '8px', fontSize: '0.85rem',
              color: '#888', cursor: 'pointer',
              marginBottom: '1rem'
            }}
          >
            Réinitialiser les filtres ✕
          </button>
        )}

        {/* État de chargement */}
        {chargement ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#888' }}>
            Chargement...
          </div>
        ) : etudiants.length === 0 ? (
          // Aucun résultat
          <div style={{
            textAlign: 'center', padding: '3rem',
            backgroundColor: 'white', borderRadius: '16px',
            color: '#888'
          }}>
            <p style={{ fontSize: '2rem', margin: '0 0 0.5rem' }}>🔍</p>
            <p>Aucun étudiant trouvé</p>
          </div>
        ) : (
          // Liste des étudiants
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {etudiants.map(etudiant => (
              <div
                key={etudiant.id}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '16px',
                  padding: '1rem 1.25rem',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem'
                }}
              >
                {/* Avatar avec initiales */}
                <div style={{
                  width: '48px', height: '48px',
                  borderRadius: '50%', backgroundColor: '#006400',
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'center', flexShrink: 0,
                  fontSize: '1rem', color: 'white', fontWeight: 'bold'
                }}>
                  {etudiant.prenom?.[0]}{etudiant.nom?.[0]}
                </div>

                {/* Infos étudiant */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    margin: 0, fontWeight: '600',
                    fontSize: '0.95rem', color: '#1a1a1a'
                  }}>
                    {etudiant.prenom} {etudiant.nom}
                  </p>
                  <p style={{
                    margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#888'
                  }}>
                    {etudiant.filiere} • {etudiant.niveau}
                  </p>
                </div>

                {/* CampusCoins */}
                <div style={{
                  backgroundColor: '#FFFDE7',
                  border: '1px solid #FFD700',
                  borderRadius: '20px',
                  padding: '0.25rem 0.6rem',
                  fontSize: '0.75rem',
                  fontWeight: '600',
                  color: '#B8860B',
                  flexShrink: 0
                }}>
                  🪙 {etudiant.campus_coins}
                </div>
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
        {/* Accueil */}
        <button onClick={() => router.push('/')}
          style={navBtnStyle}><HomeIcon size={24} className="text-green-800" /></button>

        {/* Carte */}
        <button onClick={() => router.push('/')}
          style={navBtnStyle}><MapIcon size={24} className="text-green-800" /></button>

        {/* Messages — pas encore disponible */}
        <button style={{ ...navBtnStyle, opacity: 0.3, cursor: 'not-allowed' }}>
          <MessageSquareIcon size={24} className="text-green-800" />
        </button>

        {/* Profil */}
        <button onClick={() => router.push('/profil')}
          style={navBtnStyle}><UserIcon size={24} className="text-green-800" /></button>
      </nav>
    </div>
  )
}

// Style réutilisable pour les boutons de la navbar
const navBtnStyle: React.CSSProperties = {
  background: 'none', border: 'none',
  fontSize: '1.5rem', cursor: 'pointer',
  padding: '0.5rem'
}