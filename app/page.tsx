'use client'

import dynamic from 'next/dynamic'
import {
  Menu,
  Bell,
  Home as HomeIcon,
  Map,
  MessageSquare,
  User,
} from 'lucide-react'

const MapView = dynamic(
  () => import('@/components/map/MapView'),
  { ssr: false }
)

export default function HomePage() {
  return (
    <main className="h-screen flex flex-col bg-[#eef1e8]">
      {/* Header */}
      <header className="bg-white h-20 flex items-center justify-between px-6 shadow-sm z-30">
        <Menu
          size={28}
          className="text-green-800 cursor-pointer"
        />

        <h1 className="text-3xl font-bold text-green-800">
          CampusUL
        </h1>

        <Bell
          size={28}
          className="text-green-800 cursor-pointer"
        />
      </header>

      {/* Carte */}
      <section className="relative flex-1">
        <MapView />

        {/* Carte d'information */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white rounded-3xl shadow-xl p-5 w-[90%] max-w-md z-30">
          <h2 className="text-2xl font-bold">
            Amphi A
          </h2>

          <p className="text-gray-600 mt-2">
            🟢 Ouvert • Campus Nord
          </p>

          <div className="flex gap-3 mt-4">
            <button className="bg-green-800 text-white px-5 py-3 rounded-xl font-medium">
              Itinéraire
            </button>

            <button className="border border-gray-300 px-5 py-3 rounded-xl font-medium">
              Signaler
            </button>
          </div>
        </div>
      </section>

      {/* Fil du campus */}
      <section className="bg-[#eef1e8] p-4">
        <h2 className="text-xl font-bold mb-4">
          🔴 Fil du campus
        </h2>

        <div className="bg-white rounded-3xl p-4 shadow">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold">
                Étudiant L2
              </h3>

              <p className="text-gray-500 text-sm">
                il y a 2 min
              </p>
            </div>

            <button className="bg-gray-100 px-4 py-2 rounded-full">
              Info
            </button>
          </div>

          <p className="text-lg mt-4">
            Salle A204 est libre 🟢
          </p>
        </div>
      </section>

      {/* Navigation bas */}
      <nav className="h-20 bg-white flex justify-around items-center border-t shadow-md">
        <HomeIcon
          size={24}
          className="text-green-800 cursor-pointer"
        />

        <Map
          size={24}
          className="text-green-800 cursor-pointer"
        />

        <MessageSquare
          size={24}
          className="text-green-800 cursor-pointer"
        />

        <User
          size={24}
          className="text-green-800 cursor-pointer"
        />
      </nav>
    </main>
  )
}