// types/index.ts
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