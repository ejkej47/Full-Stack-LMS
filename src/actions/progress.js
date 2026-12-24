'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getUser } from '@/lib/auth'
import { canAccessModule, getAccess } from '@/lib/access'

export async function toggleLessonComplete(lessonId, isCurrentlyCompleted, pathToRevalidate) {
  const user = await getUser()
  if (!user) return

  const supabase = await createClient()
  const { data: lesson } = await supabase
    .from('lessons').select('id, module_id, course_id, is_free').eq('id', lessonId).maybeSingle()
  if (!lesson) return
  if (!lesson.is_free) {
    const module = { id: lesson.module_id, course_id: lesson.course_id }
    if (!canAccessModule(await getAccess(user), module)) return
  }

  const { error } = isCurrentlyCompleted
    ? await supabase.from('user_lesson_progress').delete().match({ user_id: user.id, lesson_id: lessonId })
    : await supabase.from('user_lesson_progress').upsert({
        user_id: user.id,
        lesson_id: lessonId,
        is_completed: true,
        completed_at: new Date().toISOString(),
      })
  if (error) console.error('Greška pri čuvanju napretka:', error)

  revalidatePath(pathToRevalidate)
}
