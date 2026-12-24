'use client'

import { useActionState } from 'react'
import { changePassword } from '@/actions/auth'
import { updateProfile } from '@/actions/profile'
import { Field, FormMessage, SubmitButton } from '@/components/auth/AuthUI'

export function ProfileForm({ email, fullName }) {
  const [state, formAction, isPending] = useActionState(updateProfile, null)
  return (
    <form action={formAction} className="space-y-5">
      <FormMessage state={state} />
      <Field label="Email adresa" id="email" type="email" value={email} disabled readOnly />
      <Field label="Ime i prezime" id="fullName" autoComplete="name" defaultValue={fullName} key={fullName} required minLength={2} maxLength={100} />
      <SubmitButton pending={isPending}>Sačuvaj izmene</SubmitButton>
    </form>
  )
}

export function PasswordForm() {
  const [state, formAction, isPending] = useActionState(changePassword, null)
  return (
    <form action={formAction} className="space-y-5">
      <FormMessage state={state} />
      <Field label="Trenutna lozinka" id="currentPassword" type="password" autoComplete="current-password" required />
      <Field label="Nova lozinka (najmanje 8 karaktera)" id="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      <Field label="Ponovite novu lozinku" id="passwordConfirm" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      <SubmitButton pending={isPending}>Promeni lozinku</SubmitButton>
    </form>
  )
}
