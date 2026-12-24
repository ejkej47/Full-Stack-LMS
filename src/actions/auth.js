'use server'

import { z } from 'zod'
import { createClient as createPlainClient } from '@supabase/supabase-js'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { safeNext } from '@/lib/safe-next'

const emailSchema = z.string().trim().toLowerCase().pipe(z.email('Unesite ispravnu email adresu.'))
const passwordSchema = z.string()
  .min(8, 'Lozinka mora imati bar 8 karaktera.')
  .max(72, 'Lozinka može imati najviše 72 karaktera.')

const ERROR_MESSAGES = {
  invalid_credentials: 'Pogrešan email ili lozinka.',
  email_not_confirmed: 'Email još nije potvrđen. Otvorite link koji smo vam poslali.',
  weak_password: 'Lozinka je preslaba. Izaberite dužu ili složeniju.',
  same_password: 'Nova lozinka mora da se razlikuje od stare.',
  over_email_send_rate_limit: 'Previše poslatih emailova. Pokušajte ponovo malo kasnije.',
  over_request_rate_limit: 'Previše pokušaja. Pokušajte ponovo za nekoliko minuta.',
  email_address_not_authorized: 'Slanje emailova na ovu adresu još nije podešeno.',
  signup_disabled: 'Registracija trenutno nije moguća.',
}

function errorText(error) {
  if (ERROR_MESSAGES[error.code]) return ERROR_MESSAGES[error.code]
  console.error('Auth greška:', error.code, error.message)
  return 'Došlo je do greške. Pokušajte ponovo.'
}

async function getOrigin() {
  if (process.env.NODE_ENV !== 'development' && process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')
  }
  const host = (await headers()).get('host')
  return `${process.env.NODE_ENV === 'development' ? 'http' : 'https'}://${host}`
}

// Odredište posle povratka sa Google-a ili iz emaila. Kolačić umesto parametra u adresi,
// da adresa ostane ista kao u Supabase listi dozvoljenih adresa.
async function rememberNext(path) {
  (await cookies()).set('auth_next', path, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60,
  })
}

export async function login(prevState, formData) {
  const email = emailSchema.safeParse(formData.get('email'))
  const password = formData.get('password')
  if (!email.success || typeof password !== 'string' || !password) {
    return { error: 'Unesite email i lozinku.', email: String(formData.get('email') || '') }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email: email.data, password })
  if (error) return { error: errorText(error), email: email.data }

  revalidatePath('/', 'layout')
  redirect(safeNext(formData.get('next')))
}

export async function register(prevState, formData) {
  const values = { email: String(formData.get('email') || ''), fullName: String(formData.get('fullName') || '') }
  const parsed = z.object({
    fullName: z.string().trim().min(2, 'Unesite ime i prezime.').max(100, 'Ime je predugačko.'),
    email: emailSchema,
    password: passwordSchema,
    terms: z.literal('on', 'Potrebno je da prihvatite uslove korišćenja.'),
  }).safeParse(Object.fromEntries(formData))

  if (!parsed.success) return { ...values, error: parsed.error.issues[0].message }
  if (parsed.data.password !== formData.get('passwordConfirm')) {
    return { ...values, error: 'Lozinke se ne poklapaju.' }
  }

  const supabase = await createClient()
  await rememberNext(safeNext(formData.get('next')))
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${await getOrigin()}/auth/callback`,
    },
  })
  // Ne otkrivamo da li nalog sa tim emailom već postoji.
  if (error && !['user_already_exists', 'email_exists'].includes(error.code)) {
    return { ...values, error: errorText(error) }
  }
  if (data?.session) {
    revalidatePath('/', 'layout')
    redirect(safeNext(formData.get('next')))
  }
  return { success: 'Ako je ovo nov nalog, poslali smo vam link za potvrdu. Ako ste se sa ovim emailom već registrovali ili prijavili preko Google-a, email neće stići: prijavite se na isti način ili postavite lozinku preko „Zaboravljena lozinka“.' }
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut({ scope: 'local' })
  revalidatePath('/', 'layout')
  redirect('/login')
}

export async function signInWithGoogle(formData) {
  const supabase = await createClient()
  await rememberNext(safeNext(formData.get('next')))
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${await getOrigin()}/auth/callback` },
  })
  if (error || !data?.url) redirect('/login?error=google')
  redirect(data.url)
}

export async function forgotPassword(prevState, formData) {
  const email = emailSchema.safeParse(formData.get('email'))
  if (!email.success) return { error: email.error.issues[0].message }

  const supabase = await createClient()
  await rememberNext('/update-password')
  const { error } = await supabase.auth.resetPasswordForEmail(email.data, {
    redirectTo: `${await getOrigin()}/auth/callback`,
  })
  if (error) return { error: errorText(error) }
  return { success: 'Ako nalog sa tim emailom postoji, poslali smo link za novu lozinku.' }
}

// Nova lozinka posle klika na link iz emaila.
export async function updatePassword(prevState, formData) {
  const cookieStore = await cookies()
  if (!cookieStore.get('password_recovery')) redirect('/forgot-password')

  const password = passwordSchema.safeParse(formData.get('password'))
  if (!password.success) return { error: password.error.issues[0].message }
  if (password.data !== formData.get('passwordConfirm')) return { error: 'Lozinke se ne poklapaju.' }

  const supabase = await createClient()
  // Google nalog i posle dodavanja lozinke nema „email“ među provajderima, pa to beležimo zbog prikaza profila.
  const { error } = await supabase.auth.updateUser({ password: password.data, data: { has_password: true } })
  if (error) return { error: errorText(error) }

  await supabase.auth.signOut({ scope: 'others' })
  cookieStore.delete('password_recovery')
  redirect('/profile')
}

// Promena lozinke iz profila traži i trenutnu lozinku.
export async function changePassword(prevState, formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/profile')

  const password = passwordSchema.safeParse(formData.get('password'))
  if (!password.success) return { error: password.error.issues[0].message }
  if (password.data !== formData.get('passwordConfirm')) return { error: 'Lozinke se ne poklapaju.' }

  const verifier = createPlainClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } }
  )
  const { error: currentError } = await verifier.auth.signInWithPassword({
    email: user.email,
    password: String(formData.get('currentPassword') || ''),
  })
  if (currentError) {
    return { error: currentError.code === 'invalid_credentials' ? 'Trenutna lozinka nije tačna.' : errorText(currentError) }
  }

  const { error } = await supabase.auth.updateUser({ password: password.data })
  if (error) return { error: errorText(error) }
  await supabase.auth.signOut({ scope: 'others' })
  return { success: 'Lozinka je promenjena. Ostali uređaji su odjavljeni.' }
}
