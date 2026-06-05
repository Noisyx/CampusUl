'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const FILIERES = [
  'Informatique',
  'Mathématiques',
  'Physique',
  'Chimie',
  'Biologie',
  'Droit',
  'Économie',
  'Lettres',
  'Sciences de l\'éducation',
]

const NIVEAUX = ['L1', 'L2', 'L3', 'Master 1', 'Master 2']

const labelClass = 'block mb-1.5 text-sm font-medium text-gray-700'
const inputClass =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-gray-700 text-sm outline-none transition focus:border-[#006400] focus:ring-2 focus:ring-[#006400]/20'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    filiere: '',
    niveau: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (!form.nom || !form.prenom || !form.email || !form.password || !form.filiere || !form.niveau) {
      setError('Tous les champs sont obligatoires')
      setLoading(false)
      return
    }

    if (form.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères')
      setLoading(false)
      return
    }

    const res = await fetch('/auth/sign-up', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    const data = await res.json()

    if (!res.ok) {
      setError(data.error)
    } else {
      router.push('/')
      router.refresh()
    }

    setLoading(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-8">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-[#006400]">
            Campus<span className="text-[#FFD700]">UL</span>
          </h1>
          <p className="mt-2 text-sm text-gray-500">Crée ton compte étudiant</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="nom" className={labelClass}>
                Nom
              </label>
              <input
                id="nom"
                name="nom"
                value={form.nom}
                onChange={handleChange}
                placeholder="Doe"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="prenom" className={labelClass}>
                Prénom
              </label>
              <input
                id="prenom"
                name="prenom"
                value={form.prenom}
                onChange={handleChange}
                placeholder="John"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="john.doe@gmail.com"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="password" className={labelClass}>
              Mot de passe
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="minimum 6 caractères"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="filiere" className={labelClass}>
              Filière
            </label>
            <select
              id="filiere"
              name="filiere"
              value={form.filiere}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="">Sélectionne ta filière</option>
              {FILIERES.map(f => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="niveau" className={labelClass}>
              Niveau
            </label>
            <select
              id="niveau"
              name="niveau"
              value={form.niveau}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="">Sélectionne ton niveau</option>
              {NIVEAUX.map(n => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#006400] py-3.5 text-base font-semibold text-white transition hover:bg-[#004d00] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Création du compte...' : "S'inscrire"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Déjà un compte ?{' '}
          <Link
            href="/auth/login"
            className="font-semibold text-[#006400] hover:underline"
          >
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  )
}
