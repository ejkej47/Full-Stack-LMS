import { redirect } from 'next/navigation'
import LoginForm from '@/components/auth/LoginForm'
import { getUser } from '@/lib/auth'
import { safeNext } from '@/lib/safe-next'

const ERRORS = {
  google: 'Prijava preko Google-a nije uspela. Pokušajte ponovo.',
  link: 'Link više ne važi ili je otvoren u drugom browseru. Pokušajte da se prijavite ili zatražite novi link.',
}

export default async function LoginPage({ searchParams }) {
  const { next, error } = await searchParams
  const target = safeNext(next)
  if (await getUser()) redirect(target)
  return <LoginForm next={target} initialError={ERRORS[error]} />
}
