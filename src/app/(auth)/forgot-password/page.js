'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { forgotPassword } from '@/actions/auth'
import { AuthCard, Field, FormMessage, SubmitButton, linkClass } from '@/components/auth/AuthUI'

export default function ForgotPasswordPage() {
  const [state, formAction, isPending] = useActionState(forgotPassword, null)
  return (
    <AuthCard title="Zaboravljena lozinka" description="Unesite email i poslaćemo vam link za novu lozinku. Otvorite ga u istom browseru.">
      <form action={formAction} className="space-y-5">
        <FormMessage state={state} />
        <Field label="Email" id="email" type="email" autoComplete="email" required />
        <SubmitButton pending={isPending} pendingText="Slanje...">Pošalji link</SubmitButton>
      </form>
      <p className="mt-8 text-center text-sm"><Link href="/login" className={linkClass}>Nazad na prijavu</Link></p>
    </AuthCard>
  )
}
