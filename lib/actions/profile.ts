'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const displayName = formData.get('display_name') as string
  const bio = formData.get('bio') as string || null
  const country = formData.get('country') as string || null
  const language = formData.get('language') as string || null
  const avatarFile = formData.get('avatar') as File | null

  let profileImageUrl: string | undefined

  if (avatarFile && avatarFile.size > 0) {
    const ext = avatarFile.name.split('.').pop()?.toLowerCase()
    if (ext && ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
      const fileName = `${user.id}/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, avatarFile)

      if (!uploadError) {
        const { data: { publicUrl } } = supabase.storage
          .from('avatars')
          .getPublicUrl(fileName)
        profileImageUrl = publicUrl
      }
    }
  }

  const updateData: Record<string, string | null> = {
    display_name: displayName,
    bio,
    country,
    language,
    updated_at: new Date().toISOString(),
  }

  if (profileImageUrl) {
    updateData.profile_image_url = profileImageUrl
  }

  const { error } = await supabase
    .from('profiles')
    .update(updateData)
    .eq('id', user.id)

  if (error) {
    return { error: error.message }
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('username')
    .eq('id', user.id)
    .single()

  revalidatePath(`/profile/${profile?.username}`)
  redirect(`/profile/${profile?.username}`)
}
