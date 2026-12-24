'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { register } from '@/actions/auth'
import { AuthCard, Field, FormMessage, GoogleButton, SubmitButton, linkClass } from './AuthUI'

export default function RegisterForm({ next }) {
  const [state, formAction, isPending] = useActionState(register, null)

  return (
    <AuthCard title="Registracija" description="Napravite nalog da biste sačuvali napredak i otključali module.">
      {state?.success ? <FormMessage state={state} /> : (
        <>
          <form action={formAction} className="space-y-5">
            <FormMessage state={state} />
            <input type="hidden" name="next" value={next} />
            <Field label="Ime i prezime" id="fullName" autoComplete="name" defaultValue={state?.fullName} key={`name-${state?.fullName}`} required minLength={2} maxLength={100} />
            <Field label="Email" id="email" type="email" autoComplete="email" defaultValue={state?.email} key={`email-${state?.email}`} required />
            <Field label="Lozinka (najmanje 8 karaktera)" id="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
            <Field label="Ponovite lozinku" id="passwordConfirm" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
            <label className="flex items-start gap-3 text-sm font-medium">
              <input type="checkbox" name="terms" required className="mt-1 accent-[var(--primary)]" />
              <span>
                Prihvatam <Link href="/uslovi-koriscenja" target="_blank" className={linkClass}>uslove korišćenja</Link> i{' '}
                <Link href="/politika-privatnosti" target="_blank" className={linkClass}>politiku privatnosti</Link>.
              </span>
            </label>
            <SubmitButton pending={isPending} pendingText="Slanje...">Registruj se</SubmitButton>
          </form>
          <GoogleButton next={next} />
        </>
      )}
      <p className="mt-8 text-center text-sm font-medium">
        Već imate nalog? <Link href={`/login?next=${encodeURIComponent(next)}`} className={linkClass}>Prijavite se</Link>
      </p>
    </AuthCard>
  )
}
