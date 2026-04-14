'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp']

export async function createPost(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const image = formData.get('image') as File
  const workName = formData.get('work_name') as string
  const characterName = formData.get('character_name') as string
  const locationName = formData.get('location_name') as string
  const title = formData.get('title') as string || null
  const caption = formData.get('caption') as string || null

  if (!image || !workName || !characterName || !locationName) {
    return { error: 'image, work_name, character_name, location_name are required' }
  }

  const ext = image.name.split('.').pop()?.toLowerCase()
  if (!ext || !ALLOWED_EXTENSIONS.includes(ext)) {
    return { error: 'Invalid image format. Use jpg, png, gif, or webp.' }
  }

  const fileName = `${user.id}/${Date.now()}.${ext}`
  const { error: uploadError } = await supabase.storage
    .from('posts')
    .upload(fileName, image)

  if (uploadError) {
    return { error: 'Image upload failed: ' + uploadError.message }
  }

  const { data: { publicUrl } } = supabase.storage
    .from('posts')
    .getPublicUrl(fileName)

  const { error: insertError } = await supabase.from('posts').insert({
    user_id: user.id,
    image_url: publicUrl,
    title,
    caption,
    work_name: workName,
    character_name: characterName,
    location_name: locationName,
  })

  if (insertError) {
    return { error: insertError.message }
  }

  revalidatePath('/')
  redirect('/')
}
