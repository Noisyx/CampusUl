'use client'

import { useState } from 'react'

type Props = {
  // Callback appelé quand l'utilisateur tape ou efface
  onSearch: (terme: string) => void
}

export default function SearchBar({ onSearch }: Props) {
  const [valeur, setValeur] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValeur(e.target.value)
    // Appeler le callback à chaque frappe
    onSearch(e.target.value)
  }

  const effacer = () => {
    setValeur('')
    onSearch('')
  }

  return (
    <div style={{
      position: 'absolute',
      top: '1rem',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 1000, // Au dessus de la carte Leaflet
      width: '90%',
      maxWidth: '400px'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: '25px',
        padding: '0.6rem 1rem',
        boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
        gap: '0.5rem'
      }}>
        {/* Icône loupe */}
        <span style={{ fontSize: '1rem', color: '#888' }}>🔍</span>

        <input
          type="text"
          value={valeur}
          onChange={handleChange}
          placeholder="Rechercher une salle..."
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            fontSize: '0.9rem',
            color: '#1a1a1a',
            backgroundColor: 'transparent'
          }}
        />

        {/* Bouton effacer — visible seulement si du texte est saisi */}
        {valeur && (
          <button
            onClick={effacer}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#888',
              fontSize: '1rem',
              padding: 0
            }}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  )
}