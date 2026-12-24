import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import PageShell, { buttonClass, cardClass } from '@/components/layout/PageShell'

export default async function CoursesPage() {
  const supabase = await createClient()

  const { data: courses, error } = await supabase
    .from('courses')
    .select('id, title, description, slug, price')
    .order('created_at', { ascending: false })

  if (error) console.error('Greška pri učitavanju kurseva:', error)

  return (
    <PageShell eyebrow="Programi" title="Dostupni kursevi">
      {error && <p className={cardClass}>Došlo je do greške pri učitavanju kurseva. Pokušajte ponovo.</p>}
      {!error && courses.length === 0 && <p className={cardClass}>Trenutno nema dostupnih kurseva.</p>}

      <ul className="space-y-6">
        {courses?.map((course) => (
          <li key={course.id} className={`${cardClass} flex flex-col md:flex-row md:items-center gap-6 justify-between`}>
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-2">{course.title}</h2>
              <p className="font-medium opacity-80 leading-relaxed mb-4 max-w-3xl">{course.description}</p>
              <p className="font-extrabold text-xl">{course.price === 0 ? 'Besplatno' : `${course.price} RSD`}</p>
            </div>
            <Link href={`/course/${course.slug}`} className={`${buttonClass} shrink-0`}>Pogledaj detalje</Link>
          </li>
        ))}
      </ul>
    </PageShell>
  )
}
