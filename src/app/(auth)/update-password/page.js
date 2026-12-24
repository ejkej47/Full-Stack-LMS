import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import UpdatePasswordForm from '@/components/auth/UpdatePasswordForm'
import { getUser } from '@/lib/auth'

export default async function UpdatePasswordPage() {
  if (!(await getUser()) || !(await cookies()).get('password_recovery')) redirect('/forgot-password')
  return <UpdatePasswordForm />
}
