import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import LikeButton from '@/components/like-button'

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: post } = await supabase
    .from('posts')
    .select(`
      *,
      profiles (
        id,
        username,
        display_name,
        profile_image_url
      )
    `)
    .eq('id', id)
    .single()

  if (!post) {
    notFound()
  }

  const profile = Array.isArray(post.profiles) ? post.profiles[0] : post.profiles

  // Get like count
  const { count: likeCount } = await supabase
    .from('likes')
    .select('*', { count: 'exact', head: true })
    .eq('post_id', id)

  // Check if current user liked
  const { data: { user } } = await supabase.auth.getUser()
  let liked = false
  if (user) {
    const { data: existingLike } = await supabase
      .from('likes')
      .select('id')
      .eq('user_id', user.id)
      .eq('post_id', id)
      .single()
    liked = !!existingLike
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <img
        src={post.image_url}
        alt={post.character_name}
        className="w-full rounded-xl"
      />
      <div className="mt-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            {post.title && (
              <h1 className="text-xl font-bold text-gray-900">{post.title}</h1>
            )}
          </div>
          <LikeButton
            postId={id}
            liked={liked}
            count={likeCount || 0}
            disabled={!user}
          />
        </div>

        {post.caption && (
          <p className="text-gray-700">{post.caption}</p>
        )}

        <div className="space-y-1 text-sm">
          <p>
            <span className="font-medium text-gray-900">Character:</span>{' '}
            <span className="text-gray-700">{post.character_name}</span>
          </p>
          <p>
            <span className="font-medium text-gray-900">Work:</span>{' '}
            <span className="text-gray-700">{post.work_name}</span>
          </p>
          <p>
            {'\u{1F4CD}'}{' '}
            <span className="text-gray-700">{post.location_name}</span>
          </p>
        </div>

        <div className="pt-3 border-t border-gray-200">
          <Link
            href={`/profile/${profile?.username}`}
            className="flex items-center gap-3 hover:opacity-80"
          >
            {profile?.profile_image_url ? (
              <img
                src={profile.profile_image_url}
                alt={profile.display_name}
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center text-pink-500 font-bold">
                {profile?.display_name?.[0]?.toUpperCase() || '?'}
              </div>
            )}
            <span className="font-medium text-gray-900">
              {profile?.display_name}
            </span>
          </Link>
        </div>
      </div>
    </div>
  )
}
