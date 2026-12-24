import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import CourseClient from './CourseClient'
import { getUser } from '@/lib/auth'
import { canAccessCourse, canAccessModule, getAccess } from '@/lib/access'

export default async function CourseDetailsPage({ params }) {
  const { courseSlug } = await params
  const supabase = await createClient()

  const user = await getUser()

  // 1. Dohvatanje detalja o konkretnom kursu
  const { data: course, error: courseError } = await supabase
    .from('courses')
    .select('id, title, description, price, slug, image_url')
    .eq('slug', courseSlug)
    .single()

  if (courseError || !course) {
    notFound() 
  }

  // 2. Dohvatanje modula
  const { data: modules } = await supabase
    .from('modules')
    .select('id, course_id, title, description, slug, order, price, image_url')
    .eq('course_id', course.id)
    .order('order', { ascending: true })

  // 3. Dohvatanje lekcija
  const { data: lessons } = await supabase
    .from('lessons')
    .select('id, module_id, title, slug, is_free, lesson_order')
    .eq('course_id', course.id)
    .order('lesson_order', { ascending: true })

  // Grupisanje lekcija po modulu
  const lessonsByModule = {}
  if (lessons) {
    lessons.forEach((lesson) => {
      if (!lessonsByModule[lesson.module_id]) {
        lessonsByModule[lesson.module_id] = []
      }
      lessonsByModule[lesson.module_id].push(lesson)
    })
  }

  const access = await getAccess(user)
  const unlockedModuleIds = (modules || []).filter((m) => canAccessModule(access, m)).map((m) => m.id)

  return (
    <CourseClient 
      course={course} 
      modules={modules || []} 
      lessonsByModule={lessonsByModule} 
      isLoggedIn={!!user}
      hasCourseAccess={canAccessCourse(access, course.id)}
      unlockedModuleIds={unlockedModuleIds}
    />
  )
}