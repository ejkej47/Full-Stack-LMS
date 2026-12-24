'use client'

import { useEffect } from 'react'
import PageShell, { buttonClass } from '@/components/layout/PageShell'

export default function ErrorPage({ error }) {
  useEffect(() => console.error(error), [error])
  return (
    <PageShell title="Nešto nije u redu" description="Stranica trenutno ne može da se učita. Pokušajte ponovo.">
      <button type="button" onClick={() => window.location.reload()} className={buttonClass}>Pokušaj ponovo</button>
    </PageShell>
  )
}
