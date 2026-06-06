// types/index.ts
export type Statut = 'libre' | 'occupé'
export type SalleType = 'salle' | 'resto' | 'bureau' | 'evenement'

export type Salle = {
  id: string
  nom: string
  latitude: number
  longitude: number
  statut: 'libre' | 'occupé'
  type: SalleType        // ← nouveau champ
  campus?: string        // ← optionnel, ex: "Campus Nord"
}

export type Signalement = {
  id: string
  etudiant_id: string
  contenu: string
  created_at: string
  profils: {
    nom: string
    prenom: string
    filiere: string
    niveau: string
  }
}

// Type pour un étudiant dans le trombinoscope
export type Etudiant = {
  id: string
  nom: string
  prenom: string
  filiere: string
  niveau: string
  campus_coins: number
  created_at: string
}

// Type pour un message
export type Message = {
  id: string
  expediteur_id: string
  destinataire_id: string
  contenu: string
  lu: boolean
  created_at: string
  expediteur?: {
    id: string
    nom: string
    prenom: string
  }
  destinataire?: {
    id: string
    nom: string
    prenom: string
  }
}

// Type pour une conversation
export type Conversation = {
  avec: {
    id: string
    nom: string
    prenom: string
    filiere: string
    niveau: string
  }
  dernierMessage: Message
  nonLus: number
}