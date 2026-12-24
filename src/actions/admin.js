'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth'
import { grantCourse, grantModule, revokeCourse, revokeModule } from '@/lib/access'
import { createAdminClient } from '@/lib/supabase/admin'

const accessSchema = z.object({
  userId: z.guid(),
  kind: z.enum(['course', 'module']),
  itemId: z.guid(),
  grant: z.enum(['true', 'false']),
})

export async function setAccess(formData) {
  await requireAdmin()
  const { userId, kind, itemId, grant } = accessSchema.parse(Object.fromEntries(formData))

  if (grant === 'false') {
    await (kind === 'course' ? revokeCourse(userId, itemId) : revokeModule(userId, itemId))
  } else if (kind === 'course') {
    await grantCourse(userId, itemId)
  } else {
    const { data: module, error } = await createAdminClient()
      .from('modules').select('id, course_id').eq('id', itemId).single()
    if (error) throw error
    await grantModule(userId, module)
  }
  revalidatePath(`/admin/users/${userId}`)
}

export async function setAdminRole(formData) {
  const admin = await requireAdmin()
  const { userId, grant } = accessSchema.pick({ userId: true, grant: true }).parse(Object.fromEntries(formData))
  if (userId === admin.id) throw new Error('Ne možete menjati sopstvenu admin ulogu.')

  const { error } = await createAdminClient().auth.admin.updateUserById(userId, {
    app_metadata: { role: grant === 'true' ? 'admin' : null },
  })
  if (error) throw error
  revalidatePath(`/admin/users/${userId}`)
}
