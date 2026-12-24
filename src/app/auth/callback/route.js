import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { safeNext } from '@/lib/safe-next'

// Povratak sa Google prijave, potvrde emaila i linka za novu lozinku.
export async function GET(request) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get('code')
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type')
  const next = type === 'recovery'
    ? '/update-password'
    : safeNext(searchParams.get('next') ?? request.cookies.get('auth_next')?.value)

  const supabase = await createClient()
  let ok = false
  if (code) ok = !(await supabase.auth.exchangeCodeForSession(code)).error
  else if (tokenHash && type) ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error

  const response = NextResponse.redirect(new URL(ok ? next : '/login?error=link', origin))
  response.cookies.delete('auth_next')
  if (ok && next === '/update-password') {
    response.cookies.set('password_recovery', '1', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 15 * 60,
    })
  }
  return response
}
