import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import PostCard from '@/components/post-card'
import FollowButton from '@/components/follow-button'

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single()

  if (!profile) {
    notFound()
  }

  // Get posts
  const { data: posts } = await supabase
    .from('posts')
    .select('*')
    .eq('user_id', profile.id)
    .order('created_at', { ascending: false })

  // Get follow counts
  const { count: followerCount } = await supabase
    .from('follows')
    .select('*', { count: 'exact', head: true })
    .eq('following_user_id', profile.id)

  const { count: followingCount } = await supabase
    .from('follows')
    .select('*', { count: 'exact', head: true })
    .eq('follower_user_id', profile.id)

  // Get like counts for posts
  const postIds = posts?.map((p) => p.id) || []
  const { data: likeCounts } = postIds.length > 0
    ? await supabase.from('likes').select('post_id').in('post_id', postIds)
    : { data: [] }

  const likeCountMap: Record<string, number> = {}
  likeCounts?.forEach((l) => {
    likeCountMap[l.post_id] = (likeCountMap[l.post_id] || 0) + 1
  })

  // Check if current user follows this profile
  const { data: { user } } = await supabase.auth.getUser()
  const isOwnProfile = user?.id === profile.id
  let isFollowing = false
  if (user && !isOwnProfile) {
    const { data: follow } = await supabase
      .from('follows')
      .select('id')
      .eq('follower_user_id', user.id)
      .eq('following_user_id', profile.id)
      .single()
    isFollowing = !!follow
  }

  const roleMap: Record<string, string> = {
    cosplayer: 'Cosplayer',
    photographer: 'Photographer',
    fan: 'Fan',
  }
  const roleLabel = roleMap[profile.role] || profile.role

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* Profile header */}
      <div className="flex items-start gap-4 mb-6">
        {profile.profile_image_url ? (
          <img
            src={profile.profile_image_url}
            alt={profile.display_name}
            className="w-20 h-20 rounded-full object-cover"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-pink-100 flex items-center justify-center text-pink-500 text-2xl font-bold">
            {profile.display_name[0]?.toUpperCase() || '?'}
          </div>
        )}
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold">{profile.display_name}</h1>
            {isOwnProfile ? (
              <Link
                href="/settings/profile"
                className="px-3 py-1 text-sm border border-gray-300 rounded-full hover:bg-gray-50"
              >
                Edit
              </Link>
            ) : user ? (
              <FollowButton
                targetUserId={profile.id}
                isFollowing={isFollowing}
              />
            ) : null}
          </div>
          <p className="text-sm text-gray-500">@{profile.username}</p>
          <span className="inline-block mt-1 px-2 py-0.5 text-xs bg-pink-50 text-pink-600 rounded-full">
            {roleLabel}
          </span>
          {profile.bio && (
            <p className="mt-2 text-sm text-gray-700">{profile.bio}</p>
          )}
          <div className="flex gap-4 mt-2 text-sm text-gray-600">
            <span><strong>{followingCount || 0}</strong> following</span>
            <span><strong>{followerCount || 0}</strong> followers</span>
          </div>
          {(profile.country || profile.language) && (
            <p className="text-xs text-gray-400 mt-1">
              {[profile.country, profile.language].filter(Boolean).join(' / ')}
            </p>
          )}
        </div>
      </div>

      {/* Posts grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {posts?.map((post) => (
          <PostCard
            key={post.id}
            id={post.id}
            image_url={post.image_url}
            character_name={post.character_name}
            work_name={post.work_name}
            location_name={post.location_name}
            display_name={profile.display_name}
            username={profile.username}
            like_count={likeCountMap[post.id] || 0}
          />
        ))}
      </div>
      {(!posts || posts.length === 0) && (
        <p className="text-center text-gray-500 py-8">No posts yet.</p>
      )}
    </div>
  )
}
