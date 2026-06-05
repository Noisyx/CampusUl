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