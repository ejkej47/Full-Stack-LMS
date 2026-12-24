import { redirect } from 'next/navigation'
import RegisterForm from '@/components/auth/RegisterForm'
import { getUser } from '@/lib/auth'
import { safeNext } from '@/lib/safe-next'

export default async function RegisterPage({ searchParams }) {
  const target = safeNext((await searchParams).next)
  if (await getUser()) redirect(target)
  return <RegisterForm next={target} />
}
