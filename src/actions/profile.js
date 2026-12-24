'use server'

import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateProfile(prevState, formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Prijavite se ponovo.' }

  const fullName = z.string().trim().min(2).max(100).safeParse(formData.get('fullName'))
  if (!fullName.success) return { error: 'Ime mora imati između 2 i 100 karaktera.' }

  const { data, error } = await supabase
    .from('profiles')
    .update({ full_name: fullName.data, updated_at: new Date().toISOString() })
    .eq('id', user.id)
    .select('id')
  if (error || data.length === 0) {
    console.error('Greška pri čuvanju profila:', error)
    return { error: 'Izmene nisu sačuvane. Pokušajte ponovo.' }
  }

  // Navigacija čita ime iz naloga.
  await supabase.auth.updateUser({ data: { full_name: fullName.data } })
  revalidatePath('/profile')
  return { success: 'Profil je uspešno ažuriran.' }
}
