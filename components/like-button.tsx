'use client'

import { useTransition } from 'react'
import { toggleLike } from '@/lib/actions/likes'

type LikeButtonProps = {
  postId: string
  liked: boolean
  count: number
  disabled?: boolean
}

export default function LikeButton({ postId, liked, count, disabled }: LikeButtonProps) {
  const [isPending, startTransition] = useTransition()

  function handleClick() {
    startTransition(() => {
      toggleLike(postId)
    })
  }

  return (
    <button
      onClick={handleClick}
      disabled={disabled || isPending}
      className="flex items-center gap-1 text-sm disabled:opacity-50"
    >
      <span className={liked ? 'text-red-500' : 'text-gray-400'}>
        {liked ? '\u{2764}\u{FE0F}' : '\u{1F90D}'}
      </span>
      <span className="text-gray-600">{count}</span>
    </button>
  )
}
