import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { requireUser } from '@/lib/auth'
import { getUserGrants } from '@/lib/access'
import PageShell, { buttonClass, cardClass } from '@/components/layout/PageShell'

function AccessCard({ title, description, href, buttonText }) {
  return (
    <div className={`${cardClass} flex flex-col items-start`}>
      <h3 className="text-xl font-extrabold tracking-tight mb-2">{title}</h3>
      <p className="text-sm font-medium opacity-70 leading-relaxed line-clamp-3 mb-6">{description}</p>
      <Link href={href} className={`${buttonClass} mt-auto`}>{buttonText}</Link>
    </div>
  )
}

export default async function MyCoursesPage() {
  const user = await requireUser('/my-courses')
  const { courseIds, moduleIds } = await getUserGrants(user.id)
  const supabase = await createClient()

  const [{ data: courses }, { data: allModules }] = await Promise.all([
    supabase.from('courses').select('id, title, slug, description').in('id', [...courseIds]),
    supabase.from('modules').select('id, course_id, title, slug, description, courses(slug)').in('id', [...moduleIds]).order('order'),
  ])
  // Modul iz celog kupljenog kursa ne prikazujemo još jednom.
  const modules = (allModules || []).filter((m) => !courseIds.has(m.course_id))

  return (
    <PageShell title="Moji kursevi i moduli" description="Pregled sadržaja kom imate pristup.">
      {!courses?.length && !modules.length && (
        <div className={cardClass}>
          <p className="font-medium mb-6">Trenutno nemate otključanih kurseva ni modula.</p>
          <Link href="/courses" className={buttonClass}>Istražite našu ponudu</Link>
        </div>
      )}

      {courses?.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-extrabold tracking-tight mb-6">Moji kursevi</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <AccessCard key={course.id} title={course.title} description={course.description} href={`/course/${course.slug}`} buttonText="Nastavi učenje" />
            ))}
          </div>
        </section>
      )}

      {modules.length > 0 && (
        <section>
          <h2 className="text-2xl font-extrabold tracking-tight mb-6">Moji moduli</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {modules.map((module) => (
              <AccessCard key={module.id} title={module.title} description={module.description} href={`/course/${module.courses.slug}/module/${module.slug}`} buttonText="Pristupi modulu" />
            ))}
          </div>
        </section>
      )}
    </PageShell>
  )
}
