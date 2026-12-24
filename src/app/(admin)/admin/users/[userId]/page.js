import Link from 'next/link'
import { notFound } from 'next/navigation'
import { z } from 'zod'
import { setAccess, setAdminRole } from '@/actions/admin'
import { isAdmin, isEnvAdmin, requireAdmin } from '@/lib/auth'
import { getUserGrants } from '@/lib/access'
import { createAdminClient } from '@/lib/supabase/admin'
import PageShell, { buttonClass, cardClass, secondaryButtonClass } from '@/components/layout/PageShell'

function ToggleForm({ action, fields, granted, grantText = 'Otključaj', revokeText = 'Ukloni pristup' }) {
  return (
    <form action={action} className="shrink-0">
      {Object.entries(fields).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      <input type="hidden" name="grant" value={String(!granted)} />
      <button className={granted ? secondaryButtonClass : buttonClass}>{granted ? revokeText : grantText}</button>
    </form>
  )
}

export default async function AdminUserPage({ params }) {
  const admin = await requireAdmin()
  const { userId } = await params
  if (!z.guid().safeParse(userId).success) notFound()

  const db = createAdminClient()
  const [{ data: userData }, { data: courses, error }, grants] = await Promise.all([
    db.auth.admin.getUserById(userId),
    db.from('courses').select('id, title, modules(id, title, order)').order('created_at'),
    getUserGrants(userId),
  ])
  const user = userData?.user
  if (!user) notFound()
  if (error) throw error

  return (
    <PageShell narrow eyebrow="Admin" title={user.user_metadata?.full_name || 'Bez imena'} description={user.email}>
      <Link href="/admin" className={`${secondaryButtonClass} mb-8`}>Nazad na korisnike</Link>

      <div className="space-y-8">
        {courses.map((course) => {
          const hasCourse = grants.courseIds.has(course.id)
          return (
            <section key={course.id} className={cardClass}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--accent-soft)]">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight">{course.title}</h2>
                  <p className="text-sm font-medium opacity-70">Ceo kurs, uključujući sve module</p>
                </div>
                <ToggleForm action={setAccess} fields={{ userId, kind: 'course', itemId: course.id }} granted={hasCourse} grantText="Otključaj ceo kurs" />
              </div>
              <ul className="divide-y divide-[var(--accent-soft)]">
                {[...course.modules].sort((a, b) => a.order - b.order).map((module) => {
                  const hasModule = grants.moduleIds.has(module.id)
                  return (
                    <li key={module.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5">
                      <div>
                        <p className="font-bold">{module.title}</p>
                        <p className="text-sm font-medium opacity-70">
                          {hasModule ? 'Modul je posebno otključan' : hasCourse ? 'Otključano preko celog kursa' : 'Zaključano'}
                        </p>
                      </div>
                      <ToggleForm action={setAccess} fields={{ userId, kind: 'module', itemId: module.id }} granted={hasModule} grantText="Otključaj modul" />
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}

        <section className={`${cardClass} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">Admin uloga</h2>
            <p className="text-sm font-medium opacity-70">Admin vidi sav sadržaj i može da menja pristup svim korisnicima.</p>
          </div>
          {user.id === admin.id || isEnvAdmin(user) ? (
            <p className="text-sm font-bold">{user.id === admin.id ? 'Ovo je vaš nalog' : 'Glavni admin'}</p>
          ) : (
            <ToggleForm action={setAdminRole} fields={{ userId }} granted={isAdmin(user)} grantText="Dodeli admin ulogu" revokeText="Ukloni admin ulogu" />
          )}
        </section>
      </div>
    </PageShell>
  )
}
