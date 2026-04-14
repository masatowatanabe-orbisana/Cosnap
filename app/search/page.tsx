'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import PostCard from '@/components/post-card'

type SearchResult = {
  id: string
  image_url: string
  character_name: string
  work_name: string
  location_name: string
  profiles: { username: string; display_name: string; profile_image_url: string | null }
}

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({})
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    const supabase = createClient()
    const q = `%${query.trim()}%`

    const { data: posts } = await supabase
      .from('posts')
      .select(`
        id,
        image_url,
        character_name,
        work_name,
        location_name,
        profiles!inner (
          username,
          display_name,
          profile_image_url
        )
      `)
      .or(`work_name.ilike.${q},character_name.ilike.${q},location_name.ilike.${q}`)
      .order('created_at', { ascending: false })
      .limit(50)

    setResults((posts as unknown as SearchResult[]) || [])

    // Get like counts
    const postIds = posts?.map((p) => p.id) || []
    if (postIds.length > 0) {
      const { data: likes } = await supabase
        .from('likes')
        .select('post_id')
        .in('post_id', postIds)

      const countMap: Record<string, number> = {}
      likes?.forEach((l) => {
        countMap[l.post_id] = (countMap[l.post_id] || 0) + 1
      })
      setLikeCounts(countMap)
    } else {
      setLikeCounts({})
    }

    setSearched(true)
    setLoading(false)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by work, character, or location..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-pink-500 text-white rounded-lg font-medium hover:bg-pink-600 disabled:opacity-50"
        >
          {loading ? '...' : 'Search'}
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {results.map((post) => {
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
              like_count={likeCounts[post.id] || 0}
            />
          )
        })}
      </div>

      {searched && results.length === 0 && (
        <p className="text-center text-gray-500 py-8">
          No results found for &quot;{query}&quot;
        </p>
      )}
    </div>
  )
}
