'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import type { Signalement } from '@/types'
import {
  Menu,
  Bell,
  Home as HomeIcon,
  Map,
  MessageSquare,
  User,
} from 'lucide-react'
import { useRouter } from 'next/navigation'


const MapView = dynamic(
  () => import('@/components/map/MapView'),
  { ssr: false }
)

export default function HomePage() {
  const [signalements, setSignalements] = useState<Signalement[]>([])
  const [contenu, setContenu] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const fetchSignalements = async () => {
      const res = await fetch('/api/signalements')
      const data = await res.json()
      if (res.ok) setSignalements(data.signalements)
    }
    fetchSignalements()
  }, [])

  const posterSignalement = async () => {
    if (!contenu.trim()) return
    setEnvoi(true)
    const res = await fetch('/api/signalements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contenu })
    })
    const data = await res.json()
    if (res.ok) {
      setSignalements(prev => [data.signalement, ...prev])
      setContenu('')
    }
    setEnvoi(false)
  }

  return (
    <main className="h-screen flex flex-col bg-[#eef1e8]">
      {/* Header */}
      <header className="bg-white h-20 flex items-center justify-between px-6 shadow-sm z-30">
        <Menu
          size={28}
          className="text-green-800 cursor-pointer"
        />

        <h1 className="text-3xl font-bold text-green-800">
          Campus<span className="text-[#FFD700]">UL</span>
        </h1>

        <Bell
          size={28}
          className="text-green-800 cursor-pointer"
        />
      </header>

      {/* Carte */}
      <section className="relative flex-1 min-h-0">
        <MapView />
      </section>

      {/* Fil du campus */}
      <section className="bg-[#eef1e8] px-4 pt-3 pb-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="size-2 rounded-full bg-red-500 shrink-0" aria-hidden />
          <h2 className="text-sm font-semibold uppercase tracking-wide text-green-800">
            Fil du campus
          </h2>
        </div>

        <div className="flex flex-col gap-2.5 max-h-48 overflow-y-auto">
          {signalements.length === 0 && (
            <p className="text-gray-400 text-xs text-center py-2">
              Aucun signalement pour le moment
            </p>
          )}
          {signalements.map(s => (
            <div key={s.id} className="bg-white rounded-2xl px-4 py-3 shadow-sm">
              <div className="flex justify-between items-start gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900 truncate">
                    {s.profils.prenom} {s.profils.nom}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {s.profils.filiere} · {s.profils.niveau}
                  </p>
                </div>
                <p className="text-xs text-gray-400 shrink-0 tabular-nums">
                  {new Date(s.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed mt-2">{s.contenu}</p>
            </div>
          ))}
        </div>

        {/* Input poster un signalement */}
        <div className="flex gap-2 mt-3">
          <input
            type="text"
            value={contenu}
            onChange={e => setContenu(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && posterSignalement()}
            placeholder="Signaler quelque chose..."
            maxLength={200}
            className="flex-1 bg-white rounded-full px-4 py-2 text-sm text-gray-700 placeholder:text-gray-400 border border-gray-200 outline-none focus:border-green-800 focus:ring-1 focus:ring-green-800/20"
          />
          <button
            onClick={posterSignalement}
            disabled={envoi || !contenu.trim()}
            className="bg-green-800 text-white rounded-full px-4 py-2 text-sm font-medium disabled:opacity-50"
          >
            {envoi ? '...' : 'Envoyer'}
          </button>
        </div>
      </section>

      {/* Navigation bas */}
{/* Bottom navbar — chaque icône navigue vers sa page */}
        <nav className="h-20 bg-white flex justify-around items-center border-t shadow-md">
          
          {/* Accueil — ramène à la page principale */}
          <HomeIcon
            size={24}
            className="text-green-800 cursor-pointer"
            onClick={() => router.push('/')}
          />

          {/* Carte — scroll vers la carte (on est déjà sur la page) */}
          <Map
            size={24}
            className="text-green-800 cursor-pointer"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          />

          {/* Messages — page à créer plus tard */}
          <MessageSquare
              size={24}
              className="text-green-800 cursor-pointer"
              onClick={() => router.push('/messages')}
          />

          {/* Profil — page profil étudiant */}
          <User
            size={24}
            className="text-green-800 cursor-pointer"
            onClick={() => router.push('/profil')}
          />

        </nav>
    </main>
  )
}