'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function toggleFollow(targetUserId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  if (user.id === targetUserId) {
    return { error: 'Cannot follow yourself' }
  }

  const { data: existing } = await supabase
    .from('follows')
    .select('id')
    .eq('follower_user_id', user.id)
    .eq('following_user_id', targetUserId)
    .single()

  if (existing) {
    await supabase.from('follows').delete().eq('id', existing.id)
  } else {
    await supabase.from('follows').insert({
      follower_user_id: user.id,
      following_user_id: targetUserId,
    })
  }

  revalidatePath('/')
}
