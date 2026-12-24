import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { toggleLessonComplete } from '@/actions/progress'
import LessonClient from './LessonClient'
import { getUser } from '@/lib/auth'
import { canAccessModule, getAccess } from '@/lib/access'
import { createAdminClient } from '@/lib/supabase/admin'

export default async function LessonPage({ params }) {
  const { courseSlug, moduleSlug, lessonSlug } = await params
  const supabase = await createClient()

  // 1. Kurs -> modul -> lekcija moraju da pripadaju jedno drugom
  const { data: course } = await supabase
    .from('courses').select('id').eq('slug', courseSlug).maybeSingle()
  if (!course) notFound()

  const { data: moduleData } = await supabase
    .from('modules')
    .select('id, title, slug, course_id')
    .eq('slug', moduleSlug)
    .eq('course_id', course.id)
    .maybeSingle()
  if (!moduleData) notFound()

  const { data: lesson } = await supabase
    .from('lessons')
    .select('id, module_id, course_id, title, slug, lesson_order, content_type, is_free')
    .eq('slug', lessonSlug)
    .eq('module_id', moduleData.id)
    .maybeSingle()
  if (!lesson) notFound()

  // 2. Dohvatanje SVIH lekcija iz ovog modula radi navigacije i sidebara
  const { data: allModuleLessons } = await supabase
    .from('lessons')
    .select('id, title, slug, lesson_order, content_type, is_free')
    .eq('module_id', lesson.module_id)
    .order('lesson_order', { ascending: true })

  const currentLessonIndex = allModuleLessons?.findIndex(l => l.id === lesson.id) ?? 0
  const prevLesson = currentLessonIndex > 0 ? allModuleLessons[currentLessonIndex - 1] : null
  const nextLesson = currentLessonIndex < (allModuleLessons?.length - 1) ? allModuleLessons[currentLessonIndex + 1] : null

  // 3. Provera prava pristupa i napretka
  const user = await getUser()
  const hasModuleAccess = canAccessModule(await getAccess(user), moduleData)
  const hasAccess = lesson.is_free || hasModuleAccess
  let isCompleted = false
  let completedLessonIds = [] // Niz za sidebar (koje su lekcije završene)

  if (user) {
    const { data: progressData } = await supabase
      .from('user_lesson_progress')
      .select('lesson_id, is_completed')
      .eq('user_id', user.id)
      .eq('is_completed', true)

    if (progressData) {
      completedLessonIds = progressData.map(p => p.lesson_id)
      if (completedLessonIds.includes(lesson.id)) isCompleted = true
    }

  }

  // Video i tekst čitamo tek kada je pristup potvrđen, da zaključan sadržaj ne stigne do browsera
  let protectedContent = { path: null, content: null }
  if (hasAccess) {
    const { data } = await createAdminClient()
      .from('lessons').select('path, content').eq('id', lesson.id).single()
    if (data) protectedContent = data
  }

  // Helper za rutu
  const currentPath = `/course/${courseSlug}/module/${moduleSlug}/lesson/${lessonSlug}`
  const toggleAction = toggleLessonComplete.bind(null, lesson.id, isCompleted, currentPath)

  return (
    <LessonClient 
      courseSlug={courseSlug}
      moduleSlug={moduleSlug}
      lesson={{ ...lesson, ...protectedContent }}
      moduleTitle={moduleData.title}
      allModuleLessons={allModuleLessons || []}
      currentLessonIndex={currentLessonIndex}
      prevLesson={prevLesson}
      nextLesson={nextLesson}
      hasAccess={hasAccess}
      hasModuleAccess={hasModuleAccess}
      isCompleted={isCompleted}
      completedLessonIds={completedLessonIds}
      toggleAction={toggleAction}
      isUserLoggedIn={!!user}
    />
  )
}
