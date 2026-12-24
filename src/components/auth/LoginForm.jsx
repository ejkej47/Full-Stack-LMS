'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { login } from '@/actions/auth'
import { AuthCard, Field, FormMessage, GoogleButton, SubmitButton, linkClass } from './AuthUI'

export default function LoginForm({ next, initialError }) {
  const [state, formAction, isPending] = useActionState(login, initialError ? { error: initialError } : null)

  return (
    <AuthCard title="Prijava" description="Prijavite se da biste nastavili učenje i pratili napredak.">
      <form action={formAction} className="space-y-5">
        <FormMessage state={state} />
        <input type="hidden" name="next" value={next} />
        <Field label="Email" id="email" type="email" autoComplete="email" defaultValue={state?.email} key={state?.email} required />
        <Field label="Lozinka" id="password" type="password" autoComplete="current-password" required />
        <div className="text-right text-sm">
          <Link href="/forgot-password" className={linkClass}>Zaboravljena lozinka?</Link>
        </div>
        <SubmitButton pending={isPending} pendingText="Prijavljivanje...">Prijavi se</SubmitButton>
      </form>
      <GoogleButton next={next} />
      <p className="mt-8 text-center text-sm font-medium">
        Nemate nalog? <Link href={`/register?next=${encodeURIComponent(next)}`} className={linkClass}>Registrujte se</Link>
      </p>
    </AuthCard>
  )
}
