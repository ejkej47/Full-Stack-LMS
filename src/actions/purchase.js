'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { getUser } from '@/lib/auth'
import { canAccessCourse, canAccessModule, getAccess, grantCourse, grantModule } from '@/lib/access'
import { createAdminClient } from '@/lib/supabase/admin'

// Demo kupovina: otključava sadržaj bez stvarne naplate.
// Pre prave naplate postaviti DEMO_PAYMENTS=off i pristup davati tek iz potvrde platnog servisa.
export async function purchase(input) {
  const parsed = z.object({ courseId: z.guid(), moduleId: z.guid().nullable() }).safeParse(input)
  if (!parsed.success) return { error: 'Neispravan zahtev.' }

  const user = await getUser()
  if (!user) return { login: true }
  if (process.env.DEMO_PAYMENTS === 'off') return { error: 'Kupovina trenutno nije dostupna.' }

  const { courseId, moduleId } = parsed.data
  const db = createAdminClient()
  // Cenu i pripadnost modula kursu uvek čitamo iz baze, nikad iz browsera.
  const { data: item } = moduleId
    ? await db.from('modules').select('id, course_id, price').eq('id', moduleId).eq('course_id', courseId).maybeSingle()
    : await db.from('courses').select('id, price').eq('id', courseId).maybeSingle()
  if (!item) return { error: 'Sadržaj nije pronađen.' }

  try {
    const access = await getAccess(user)
    if (moduleId ? canAccessModule(access, item) : canAccessCourse(access, courseId)) {
      return { success: 'Već imate pristup ovom sadržaju.' }
    }

    let transactionId = null
    if (item.price > 0) {
      const { data, error } = await db.from('transactions').insert({
        user_id: user.id,
        course_id: courseId,
        amount: item.price,
        currency: 'RSD',
        status: 'pending',
        payment_provider: 'demo',
        provider_transaction_id: `demo_${moduleId ? `module_${moduleId}` : 'course'}_${crypto.randomUUID()}`,
      }).select('id').single()
      if (error) throw error
      transactionId = data.id
    }

    if (moduleId) await grantModule(user.id, item)
    else await grantCourse(user.id, courseId)

    if (transactionId) {
      const { error } = await db.from('transactions').update({ status: 'paid' }).eq('id', transactionId)
      if (error) throw error
    }
  } catch (error) {
    console.error('Greška pri kupovini:', error)
    return { error: 'Došlo je do greške pri kupovini.' }
  }

  revalidatePath('/', 'layout')
  return { success: moduleId ? 'Modul je otključan.' : 'Ceo kurs je otključan.' }
}
