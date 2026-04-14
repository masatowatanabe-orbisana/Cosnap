import { createClient } from '@/lib/supabase/server'
import PostCard from '@/components/post-card'

export default async function HomePage() {
  const supabase = await createClient()

  const { data: posts } = await supabase
    .from('posts')
    .select(`
      id,
      image_url,
      character_name,
      work_name,
      location_name,
      created_at,
      profiles!inner (
        username,
        display_name,
        profile_image_url
      )
    `)
    .order('created_at', { ascending: false })
    .limit(50)

  // Get like counts
  const postIds = posts?.map((p) => p.id) || []
  const { data: likeCounts } = postIds.length > 0
    ? await supabase
        .from('likes')
        .select('post_id')
        .in('post_id', postIds)
    : { data: [] }

  const likeCountMap: Record<string, number> = {}
  likeCounts?.forEach((l) => {
    likeCountMap[l.post_id] = (likeCountMap[l.post_id] || 0) + 1
  })

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {posts?.map((post) => {
          const profile = Array.isArray(post.profiles)
            ? post.profiles[0]
            : post.profiles
          return (
            <PostCard
              key={post.id}
              id={post.id}
              image_url={post.image_url}
              character_name={post.character_name}
              work_name={post.work_name}
              location_name={post.location_name}
              display_name={profile?.display_name || 'Unknown'}
              username={profile?.username || ''}
              like_count={likeCountMap[post.id] || 0}
            />
          )
        })}
      </div>
      {(!posts || posts.length === 0) && (
        <p className="text-center text-gray-500 py-12">
          No posts yet. Be the first to post!
        </p>
      )}
    </div>
  )
}
