'use client'

import { useTransition } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { purchase } from '@/actions/purchase'

const DEFAULT_CLASS = 'bg-[var(--primary)] text-white px-6 py-3 rounded-full font-bold hover:bg-[var(--primary-hover)] transition-colors disabled:opacity-60'

export default function MockCheckoutButton({
  isLoggedIn,
  courseId,
  moduleId = null,
  accessUrl = null, // korisnik već ima pristup
  accessText = 'Nastavi učenje',
  freeUrl = null, // besplatan sadržaj koji gost može odmah da otvori
  buttonText,
  className = DEFAULT_CLASS,
}) {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const pathname = usePathname()
  const goToLogin = () => router.push(`/login?next=${encodeURIComponent(pathname)}`)

  const handleClick = () => {
    if (accessUrl) return router.push(accessUrl)
    if (!isLoggedIn) return freeUrl ? router.push(freeUrl) : goToLogin()

    startTransition(async () => {
      const result = await purchase({ courseId, moduleId })
      if (result.login) goToLogin()
      else if (result.error) toast.error(result.error)
      else toast.success(result.success)
    })
  }

  return (
    <button type="button" onClick={handleClick} disabled={isPending} className={className}>
      {isPending ? 'Procesiranje...' : accessUrl ? accessText : buttonText}
    </button>
  )
}
