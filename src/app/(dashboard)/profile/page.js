import Link from 'next/link'
import { logout } from '@/actions/auth'
import { createClient } from '@/lib/supabase/server'
import { isAdmin, requireUser } from '@/lib/auth'
import { getUserGrants } from '@/lib/access'
import { PasswordForm, ProfileForm } from '@/components/account/ProfileForms'
import PageShell, { cardClass, secondaryButtonClass } from '@/components/layout/PageShell'

export default async function ProfilePage() {
  const user = await requireUser('/profile')
  const supabase = await createClient()
  const [{ data: profile }, { courseIds, moduleIds }] = await Promise.all([
    supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle(),
    getUserGrants(user.id),
  ])
  const hasPassword = user.app_metadata?.providers?.includes('email') || user.user_metadata?.has_password === true

  return (
    <PageShell title="Moj profil" description="Pregledajte status svog naloga i ažurirajte lične podatke.">
      <div className="grid gap-8 lg:grid-cols-2 items-start">
        <section className={cardClass}>
          <h2 className="text-2xl font-extrabold tracking-tight mb-6">Lični podaci</h2>
          <ProfileForm email={user.email} fullName={profile?.full_name || user.user_metadata?.full_name || ''} />
        </section>

        <section className={cardClass}>
          <h2 className="text-2xl font-extrabold tracking-tight mb-6">Vaša aktivnost</h2>
          <div className="space-y-2 font-medium mb-8">
            <p>Otključani celi kursevi: <strong>{courseIds.size}</strong></p>
            <p>Otključani pojedinačni moduli: <strong>{moduleIds.size}</strong></p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/my-courses" className={secondaryButtonClass}>Moji kursevi</Link>
            <Link href="/courses" className={secondaryButtonClass}>Svi kursevi</Link>
            {isAdmin(user) && <Link href="/admin" className={secondaryButtonClass}>Admin panel</Link>}
            <form action={logout}>
              <button type="submit" className={secondaryButtonClass}>Odjavi se</button>
            </form>
          </div>
        </section>

        <section className={cardClass}>
          <h2 className="text-2xl font-extrabold tracking-tight mb-6">Lozinka</h2>
          {hasPassword ? <PasswordForm /> : (
            <p className="font-medium opacity-80 leading-relaxed">
              Prijavljujete se preko Google naloga. Ako želite i lozinku, odjavite se i izaberite „Zaboravljena lozinka“ na strani za prijavu.
            </p>
          )}
        </section>
      </div>
    </PageShell>
  )
}
