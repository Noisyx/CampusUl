'use client'

import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import { supabase } from '@/lib/supabase'
import FilterChips from '@/components/map/FilterChips'
import type { Salle, SalleType } from '@/types'
import 'leaflet/dist/leaflet.css'

delete (L.Icon.Default.prototype as any)._getIconUrl

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

export default function MapView() {
  const [salles, setSalles] = useState<Salle[]>([])
  const [filtre, setFiltre] = useState<SalleType | 'tout'>('tout')
  const [selectedSalle, setSelectedSalle] = useState<Salle | null>(null)

  useEffect(() => {
    const fetchSalles = async () => {
      const { data, error } = await supabase
        .from('salles')
        .select('*')

      if (error) {
        console.error(error)
        return
      }

      setSalles(data ?? [])
    }

    fetchSalles()
  }, [])

  const sallesFiltrees =
    filtre === 'tout'
      ? salles
      : salles.filter((s) => s.type === filtre)

  const changerStatut = async (
    id: string,
    statut: 'libre' | 'occupé'
  ) => {
    const { error } = await supabase
      .from('salles')
      .update({ statut })
      .eq('id', id)

    if (error) {
      console.error(error)
      return
    }

    setSalles((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, statut } : s
      )
    )

    if (selectedSalle?.id === id) {
      setSelectedSalle({
        ...selectedSalle,
        statut,
      })
    }
  }

  return (
    <div className="flex flex-col h-full w-full">
      {/* Filtres */}
      <div className="relative z-20 bg-white shadow-sm">
        <FilterChips
          actif={filtre}
          onChange={setFiltre}
        />
      </div>

      {/* Carte */}
      <div className="relative z-0 flex-1 min-h-[500px]">
        <MapContainer
          center={[6.137, 1.2135]}
          zoom={17}
          style={{
            height: '100%',
            width: '100%',
          }}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {sallesFiltrees.map((salle) => (
            <Marker
              key={salle.id}
              position={[
                salle.latitude,
                salle.longitude,
              ]}
              eventHandlers={{
                click: () => setSelectedSalle(salle),
              }}
            >
              <Popup>
                <div className="p-2">
                  <h3 className="font-bold">
                    {salle.nom}
                  </h3>

                  <p
                    className={
                      salle.statut === 'libre'
                        ? 'text-green-600'
                        : 'text-red-500'
                    }
                  >
                    {salle.statut}
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Fiche salle sélectionnée */}
        {selectedSalle && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-white rounded-3xl shadow-xl p-5 w-[90%] max-w-md z-[1000]">
            <h2 className="text-2xl font-bold">
              {selectedSalle.nom}
            </h2>

            <p className="text-gray-600 mt-2">
              {selectedSalle.statut === 'libre'
                ? '🟢 Libre'
                : '🔴 Occupé'}
              {selectedSalle.campus
                ? ` • ${selectedSalle.campus}`
                : ''}
            </p>

            <div className="flex gap-3 mt-4">
              <button className="bg-green-800 text-white px-5 py-3 rounded-xl">
                Itinéraire
              </button>

              <button className="border px-5 py-3 rounded-xl">
                Signaler
              </button>
            </div>

            <div className="flex gap-2 mt-4">
              <button
                onClick={() =>
                  changerStatut(
                    selectedSalle.id,
                    'libre'
                  )
                }
                className="px-4 py-2 bg-green-600 text-white rounded-lg"
              >
                Libre
              </button>

              <button
                onClick={() =>
                  changerStatut(
                    selectedSalle.id,
                    'occupé'
                  )
                }
                className="px-4 py-2 bg-red-500 text-white rounded-lg"
              >
                Occupé
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}