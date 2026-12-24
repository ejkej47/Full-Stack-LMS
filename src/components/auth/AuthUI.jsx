'use client'

import { FcGoogle } from 'react-icons/fc'
import { signInWithGoogle } from '@/actions/auth'

export const linkClass = 'font-bold text-[var(--primary)] hover:text-[var(--primary-hover)] transition-colors'

export function AuthCard({ title, description, children }) {
  return (
    <div className="max-w-lg mx-auto px-6 py-16 md:py-24">
      <div className="bg-white p-8 md:p-10 rounded-3xl border border-[var(--accent-soft)] shadow-sm">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3">{title}</h1>
        {description && <p className="font-medium opacity-70 leading-relaxed mb-8">{description}</p>}
        {children}
      </div>
    </div>
  )
}

export function Field({ label, id, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-bold mb-2">{label}</label>
      <input
        id={id}
        name={id}
        className="w-full px-4 py-3 rounded-xl border border-[var(--accent-soft)] bg-[#F9F8F6] focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] disabled:opacity-60"
        {...props}
      />
    </div>
  )
}

export function FormMessage({ state }) {
  if (!state?.error && !state?.success) return null
  return (
    <p
      role={state.error ? 'alert' : 'status'}
      className={`px-4 py-3 rounded-xl text-sm font-bold ${state.error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-[var(--success)]'}`}
    >
      {state.error || state.success}
    </p>
  )
}

export function SubmitButton({ pending, pendingText = 'Čuvanje...', children }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full bg-[var(--primary)] text-white px-8 py-4 text-sm font-bold rounded-full hover:bg-[var(--primary-hover)] transition-colors disabled:opacity-60"
    >
      {pending ? pendingText : children}
    </button>
  )
}

export function GoogleButton({ next }) {
  return (
    <form action={signInWithGoogle} className="mt-4">
      <input type="hidden" name="next" value={next} />
      <button type="submit" className="w-full flex items-center justify-center gap-3 bg-white border border-[var(--accent-soft)] px-8 py-4 text-sm font-bold rounded-full hover:border-[var(--primary)] transition-colors">
        <FcGoogle size={20} /> Nastavi preko Google naloga
      </button>
    </form>
  )
}
