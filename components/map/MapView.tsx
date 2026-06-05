'use client'

import { useEffect, useId, useMemo, useState, useSyncExternalStore } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import { Flag, Navigation, X } from 'lucide-react'
import FilterChips from '@/components/map/FilterChips'
import type { Salle, SalleType } from '@/types'
import 'leaflet/dist/leaflet.css'

type LeafletIconDefaultProto = {
  _getIconUrl?: unknown
}
delete (L.Icon.Default.prototype as unknown as LeafletIconDefaultProto)._getIconUrl

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const MAP_CENTER: [number, number] = [6.17, 1.21]
const MAP_ZOOM = 17

const emptySubscribe = () => () => {}
const getClientSnapshot = () => true
const getServerSnapshot = () => false

function statutLabel(statut: Salle['statut']) {
  return statut === 'libre' ? '🟢 Libre' : '🔴 Occupé'
}

function statutColor(statut: Salle['statut']) {
  return statut === 'libre' ? 'text-green-600' : 'text-red-500'
}

async function fetchSalles(): Promise<Salle[]> {
  const res = await fetch('/api/salles')

  if (!res.ok) {
    console.error(await res.json())
    return []
  }

  const { salles } = await res.json()
  return salles ?? []
}

export default function MapView() {
  const [salles, setSalles] = useState<Salle[]>([])
  const [filtre, setFiltre] = useState<SalleType | 'tout'>('tout')
  const [selectedSalle, setSelectedSalle] = useState<Salle | null>(null)
  const mapReady = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot
  )
  const mapInstanceKey = useId()

  useEffect(() => {
    fetchSalles().then(setSalles)
  }, [])

  const sallesFiltrees = useMemo(
    () =>
      filtre === 'tout'
        ? salles
        : salles.filter((s) => s.type === filtre),
    [salles, filtre]
  )

  return (
    <div className="flex flex-col h-full w-full">
      <div className="relative z-20 bg-white shadow-sm">
        <FilterChips actif={filtre} onChange={setFiltre} />
      </div>

      <div className="relative z-0 flex-1 min-h-[500px]">
        {mapReady ? (
          <MapContainer
            key={mapInstanceKey}
            center={MAP_CENTER}
            zoom={MAP_ZOOM}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution="&copy; OpenStreetMap"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {sallesFiltrees.map((salle) => (
              <Marker
                key={salle.id}
                position={[salle.latitude, salle.longitude]}
                eventHandlers={{ click: () => setSelectedSalle(salle) }}
              >
                
              </Marker>
            ))}
          </MapContainer>
        ) : (
          <div className="h-full w-full bg-[#eef1e8]" />
        )}

        {selectedSalle && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-white rounded-3xl shadow-xl p-5 pt-4 w-[90%] max-w-md z-1000">
            <button
              type="button"
              onClick={() => setSelectedSalle(null)}
              aria-label="Fermer"
              className="absolute top-3 right-3 p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <X size={18} />
            </button>

            <h2 className="text-xl font-bold text-gray-900 pr-8">
              {selectedSalle.nom}
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              {statutLabel(selectedSalle.statut)}
              {selectedSalle.campus && ` • ${selectedSalle.campus}`}
            </p>

            <div className="flex gap-2 mt-4">
              <button
                type="button"
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-green-800 text-white text-sm font-medium hover:bg-green-900 transition-colors"
              >
                <Navigation size={16} />
                Itinéraire
              </button>

              <button
                type="button"
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-[#eef1e8] text-green-800 text-sm font-medium hover:bg-gray-200 transition-colors"
              >
                <Flag size={16} />
                Signaler
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
