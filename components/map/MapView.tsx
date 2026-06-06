'use client'

import { useEffect, useId, useMemo, useState, useSyncExternalStore, useRef } from 'react'
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import L from 'leaflet'
import SearchBar from '@/components/ui/searchBar'
import { Flag, Navigation, X } from 'lucide-react'
import FilterChips from '@/components/map/FilterChips'
import type { Salle, SalleType } from '@/types'
import 'leaflet/dist/leaflet.css'

type LeafletIconDefaultProto = {
  _getIconUrl?: unknown
}
delete (L.Icon.Default.prototype as unknown as LeafletIconDefaultProto)._getIconUrl

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const MAP_CENTER: [number, number] = [6.17, 1.21]
const MAP_ZOOM = 17

// Helpers pour useSyncExternalStore — évite le flash hydration
const emptySubscribe = () => () => {}
const getClientSnapshot = () => true
const getServerSnapshot = () => false

// Helpers d'affichage du statut
function statutLabel(statut: Salle['statut']) {
  return statut === 'libre' ? '🟢 Libre' : '🔴 Occupé'
}

// Composant interne qui zoome sur une salle trouvée
// DOIT être à l'intérieur de MapContainer pour accéder à useMap
function ZoomSurSalle({ salle }: { salle: Salle | null }) {
  const map = useMap()

  useEffect(() => {
    if (salle) {
      map.flyTo([salle.latitude, salle.longitude], 19, {
        animate: true,
        duration: 1
      })
    }
  }, [salle, map])

  return null
}

export default function MapView() {
  const [salles, setSalles] = useState<Salle[]>([])
  const [filtre, setFiltre] = useState<SalleType | 'tout'>('tout')
  const [selectedSalle, setSelectedSalle] = useState<Salle | null>(null)
  const [salleRecherchee, setSalleRecherchee] = useState<Salle | null>(null)

  // Référence vers les marqueurs pour ouvrir leurs popups
  const markersRef = useRef<{ [id: string]: L.Marker }>({})

  // Détecte si on est côté client pour éviter les erreurs SSR avec Leaflet
  const mapReady = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot
  )

  // Clé unique pour l'instance de la carte
  const mapInstanceKey = useId()

  // Chargement initial des salles
  useEffect(() => {
    const chargerSalles = async () => {
      const res = await fetch('/api/salles')
      const data = await res.json()
      if (res.ok) setSalles(data.salles ?? [])
      else console.error(data.error)
    }
    chargerSalles()
  }, [])

  // Recharger les salles quand le filtre change
  useEffect(() => {
    const chargerSallesFiltrees = async () => {
      const url = filtre === 'tout'
        ? '/api/salles'
        : `/api/salles?type=${filtre}`
      const res = await fetch(url)
      const data = await res.json()
      if (res.ok) setSalles(data.salles ?? [])
      else console.error(data.error)
    }
    chargerSallesFiltrees()
  }, [filtre])

  // Rechercher une salle par nom via l'API
  const rechercherSalle = async (terme: string) => {
    if (!terme.trim()) {
      // Champ vide — recharger toutes les salles
      setSalleRecherchee(null)
      const res = await fetch('/api/salles')
      const data = await res.json()
      if (res.ok) setSalles(data.salles ?? [])
      return
    }

    const res = await fetch(`/api/salles?search=${encodeURIComponent(terme)}`)
    const data = await res.json()

    if (res.ok && data.salles.length > 0) {
      setSalles(data.salles)
      // Zoomer sur la première salle trouvée
      setSalleRecherchee(data.salles[0])
      // Sélectionner la salle pour afficher la fiche en bas
      setSelectedSalle(data.salles[0])
    }
  }

  // Filtrage local — utilisé pour l'affichage des marqueurs
  // Note : le filtre est aussi appliqué côté API, ceci est une sécurité supplémentaire
  const sallesFiltrees = useMemo(
    () => filtre === 'tout' ? salles : salles.filter(s => s.type === filtre),
    [salles, filtre]
  )

  return (
    <div className="flex flex-col h-full w-full">

      {/* Filtres en haut — en dehors de la carte */}
      <div className="relative z-20 bg-white shadow-sm">
        <FilterChips actif={filtre} onChange={setFiltre} />
      </div>

      {/* Zone carte */}
      <div className="relative z-0 flex-1 min-h-[500px]">

        {/* Barre de recherche flottante */}
        <SearchBar onSearch={rechercherSalle} />

        {/* La carte — rendue uniquement côté client */}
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

            {/* ZoomSurSalle DOIT être dans MapContainer */}
            <ZoomSurSalle salle={salleRecherchee} />

            {sallesFiltrees.map(salle => (
              <Marker
                key={salle.id}
                position={[salle.latitude, salle.longitude]}
                // Clic sur marqueur → affiche la fiche en bas
                eventHandlers={{ click: () => setSelectedSalle(salle) }}
                ref={ref => {
                  if (ref) markersRef.current[salle.id] = ref
                }}
              />
            ))}

          </MapContainer>
        ) : (
          // Placeholder pendant le chargement de la carte
          <div className="h-full w-full bg-[#eef1e8]" />
        )}

        {/* Fiche salle — apparaît en bas quand une salle est sélectionnée */}
        {selectedSalle && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-white rounded-3xl shadow-xl p-5 pt-4 w-[90%] max-w-md z-[1000]">
            
            {/* Bouton fermer */}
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
            </p>

            <div className="flex gap-2 mt-4">
            {/* Après ouvre Google Maps avec les coordonnées de la salle */}
                <button
                  type="button"
                  onClick={() => {
                    // Construire l'URL Google Maps avec les coordonnées de la salle sélectionnée
                    const url = `https://www.google.com/maps/dir/?api=1&destination=${selectedSalle.latitude},${selectedSalle.longitude}`
                    // Ouvrir dans un nouvel onglet
                    window.open(url, '_blank')
                  }}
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