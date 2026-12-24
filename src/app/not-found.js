import Link from 'next/link'
import PageShell, { buttonClass } from '@/components/layout/PageShell'

export default function NotFound() {
  return (
    <PageShell eyebrow="Greška 404" title="Stranica nije pronađena" description="Možda je premeštena ili adresa nije tačna.">
      <Link href="/" className={buttonClass}>Nazad na početnu</Link>
    </PageShell>
  )
}
