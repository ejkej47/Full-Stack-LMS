import Link from 'next/link'
import { isAdmin, requireAdmin } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'
import PageShell, { buttonClass, cardClass, secondaryButtonClass } from '@/components/layout/PageShell'

export const metadata = { title: 'Admin | Emocionalna pismenost' }

export default async function AdminPage({ searchParams }) {
  await requireAdmin()
  const { q } = await searchParams
  const query = typeof q === 'string' ? q.trim().toLowerCase() : ''

  // Supabase vraća najviše 1000 korisnika po strani; za sada je to dovoljno.
  const { data, error } = await createAdminClient().auth.admin.listUsers({ page: 1, perPage: 1000 })
  if (error) throw error
  const users = data.users.filter((user) =>
    `${user.email || ''} ${user.user_metadata?.full_name || ''}`.toLowerCase().includes(query)
  )

  return (
    <PageShell eyebrow="Admin" title="Korisnici" description="Izaberite korisnika da mu dodelite ili oduzmete pristup.">
      <form className="flex flex-col sm:flex-row gap-3 mb-8">
        <input name="q" type="search" defaultValue={query} placeholder="Ime ili email" aria-label="Pretraga korisnika" className="flex-1 px-4 py-3 rounded-xl border border-[var(--accent-soft)] bg-white focus:outline-none focus:border-[var(--primary)]" />
        <button className={buttonClass}>Pretraži</button>
      </form>
      <ul className="space-y-4">
        {users.map((user) => (
          <li key={user.id} className={`${cardClass} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
            <div className="min-w-0">
              <p className="font-extrabold text-lg break-words">
                {user.user_metadata?.full_name || 'Bez imena'}
                {isAdmin(user) && <span className="ml-3 text-xs font-bold bg-[var(--bg-accent-green)] px-3 py-1 rounded-full">Admin</span>}
              </p>
              <p className="text-sm font-medium opacity-70 break-all">{user.email}{!user.email_confirmed_at && ' (email nije potvrđen)'}</p>
            </div>
            <Link href={`/admin/users/${user.id}`} className={`${secondaryButtonClass} shrink-0`}>Upravljaj pristupom</Link>
          </li>
        ))}
        {users.length === 0 && <li className={cardClass}>Nema korisnika za ovu pretragu.</li>}
      </ul>
    </PageShell>
  )
}
