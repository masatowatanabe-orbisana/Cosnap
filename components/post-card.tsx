'use client'

import { useRouter } from 'next/navigation'

type PostCardProps = {
  id: string
  image_url: string
  character_name: string
  work_name: string
  location_name: string
  display_name: string
  username: string
  like_count: number
}

export default function PostCard({
  id,
  image_url,
  character_name,
  work_name,
  location_name,
  display_name,
  username,
  like_count,
}: PostCardProps) {
  const router = useRouter()

  return (
    <div
      onClick={() => router.push(`/posts/${id}`)}
      className="block bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer"
    >
      <img
        src={image_url}
        alt={character_name}
        className="w-full rounded-t-xl"
      />
      <div className="p-3">
        <p className="font-semibold text-gray-900">{character_name}</p>
        <p className="text-sm text-gray-600">{work_name}</p>
        <p className="text-xs text-gray-500 mt-1">{'\u{1F4CD}'} {location_name}</p>
        <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
          <span
            onClick={(e) => {
              e.stopPropagation()
              router.push(`/profile/${username}`)
            }}
            className="hover:text-pink-500 cursor-pointer"
          >
            {display_name}
          </span>
          <span>{'\u{2764}\u{FE0F}'} {like_count}</span>
        </div>
      </div>
    </div>
  )
}
