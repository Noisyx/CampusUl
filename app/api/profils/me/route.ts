import { createClient } from '@/lib/supabase/server'
import { getAuthUser } from '@/lib/auth'
import { NextResponse } from 'next/server'

export async function GET() {
  const { user, error } = await getAuthUser()
  if (!user) return error

  const supabase = await createClient()

  const { data, error: dbError } = await supabase
    .from('profils')
    .select('*')
    .eq('id', user.id)
    .single()

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 })
  }

  return NextResponse.json({ profil: data }, { status: 200 })
}