'use client'

import { useActionState } from 'react'
import { updatePassword } from '@/actions/auth'
import { AuthCard, Field, FormMessage, SubmitButton } from './AuthUI'

export default function UpdatePasswordForm() {
  const [state, formAction, isPending] = useActionState(updatePassword, null)
  return (
    <AuthCard title="Nova lozinka" description="Izaberite novu lozinku za svoj nalog.">
      <form action={formAction} className="space-y-5">
        <FormMessage state={state} />
        <Field label="Nova lozinka (najmanje 8 karaktera)" id="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
        <Field label="Ponovite lozinku" id="passwordConfirm" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
        <SubmitButton pending={isPending}>Sačuvaj novu lozinku</SubmitButton>
      </form>
    </AuthCard>
  )
}
