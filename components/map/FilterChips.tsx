// components/FilterChips.tsx
'use client'

import { SalleType } from '@/types'

type Filtre = { label: string; value: SalleType | 'tout' }

const FILTRES: Filtre[] = [
  { label: 'Tout', value: 'tout' },
  { label: 'Salles', value: 'salle' },
  { label: 'Restos', value: 'resto' },
  { label: 'Bureaux', value: 'bureau' },
  { label: 'Évènements', value: 'evenement' },
]

type Props = {
  actif: SalleType | 'tout'
  onChange: (valeur: SalleType | 'tout') => void
}

export default function FilterChips({ actif, onChange }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto px-4 py-3 scrollbar-hide bg-white border-b border-gray-100">
      {FILTRES.map((f) => {
        const isActive = actif === f.value

        return (
          <button
            key={f.value}
            onClick={() => onChange(f.value)}
            aria-pressed={isActive}
            className={`
              whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium border transition-all
              ${
                isActive
                  ? 'bg-green-800 text-white border-green-800'
                  : 'bg-white text-gray-500 border-gray-300 hover:border-green-700 hover:text-green-700'
              }
            `}
          >
            {f.label}
          </button>
        )
      })}
    </div>
  )
}