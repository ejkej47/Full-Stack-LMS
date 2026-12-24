import 'server-only'
import { cache } from 'react'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export const getUser = cache(async () => {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user ?? null
})

export function isEnvAdmin(user) {
  const emails = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
  return Boolean(user?.email && user.email_confirmed_at && emails.includes(user.email.toLowerCase()))
}

// app_metadata može da menja samo server (service role), nikad sam korisnik.
export function isAdmin(user) {
  return user?.app_metadata?.role === 'admin' || isEnvAdmin(user)
}

export async function requireUser(next = '/my-courses') {
  const user = await getUser()
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`)
  return user
}

export async function requireAdmin() {
  const user = await requireUser('/admin')
  if (!isAdmin(user)) notFound()
  return user
}
