import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'
import { isAdmin } from '@/lib/auth'

// Pravila pristupa na jednom mestu:
//   ceo kurs = enrollments red bez module_id  -> svi moduli tog kursa
//   modul    = enrollments red sa module_id ili user_module_access -> samo taj modul
//   is_free lekcija -> svi, i bez prijave
//   admin    -> sve
export async function getUserGrants(userId) {
  const db = createAdminClient()
  const [enrollments, modules] = await Promise.all([
    db.from('enrollments').select('course_id, module_id').eq('user_id', userId),
    db.from('user_module_access').select('module_id').eq('user_id', userId),
  ])
  if (enrollments.error) throw enrollments.error
  if (modules.error) throw modules.error

  return {
    courseIds: new Set(enrollments.data.filter((e) => !e.module_id).map((e) => e.course_id)),
    moduleIds: new Set([
      ...enrollments.data.filter((e) => e.module_id).map((e) => e.module_id),
      ...modules.data.map((m) => m.module_id),
    ]),
  }
}

export async function getAccess(user) {
  if (!user) return { admin: false, courseIds: new Set(), moduleIds: new Set() }
  return { admin: isAdmin(user), ...(await getUserGrants(user.id)) }
}

export function canAccessCourse(access, courseId) {
  return access.admin || access.courseIds.has(courseId)
}

export function canAccessModule(access, module) {
  return canAccessCourse(access, module.course_id) || access.moduleIds.has(module.id)
}

export async function grantCourse(userId, courseId) {
  const db = createAdminClient()
  const { courseIds } = await getUserGrants(userId)
  if (courseIds.has(courseId)) return
  const { error } = await db.from('enrollments').insert({ user_id: userId, course_id: courseId, module_id: null })
  if (error) throw error
}

export async function grantModule(userId, module) {
  const db = createAdminClient()
  const { data, error: readError } = await db
    .from('enrollments').select('id').eq('user_id', userId).eq('module_id', module.id).limit(1)
  if (readError) throw readError
  if (data.length === 0) {
    const { error } = await db.from('enrollments')
      .insert({ user_id: userId, course_id: module.course_id, module_id: module.id })
    if (error) throw error
  }
  const { error } = await db.from('user_module_access')
    .upsert({ user_id: userId, module_id: module.id }, { onConflict: 'user_id,module_id', ignoreDuplicates: true })
  if (error) throw error
}

export async function revokeCourse(userId, courseId) {
  const { error } = await createAdminClient().from('enrollments')
    .delete().eq('user_id', userId).eq('course_id', courseId).is('module_id', null)
  if (error) throw error
}

export async function revokeModule(userId, moduleId) {
  const db = createAdminClient()
  const results = await Promise.all([
    db.from('enrollments').delete().eq('user_id', userId).eq('module_id', moduleId),
    db.from('user_module_access').delete().eq('user_id', userId).eq('module_id', moduleId),
  ])
  for (const { error } of results) if (error) throw error
}
