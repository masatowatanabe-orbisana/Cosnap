'use client'

import { useTransition } from 'react'
import { toggleFollow } from '@/lib/actions/follows'

type FollowButtonProps = {
  targetUserId: string
  isFollowing: boolean
  disabled?: boolean
}

export default function FollowButton({ targetUserId, isFollowing, disabled }: FollowButtonProps) {
  const [isPending, startTransition] = useTransition()

  function handleClick() {
    startTransition(() => {
      toggleFollow(targetUserId)
    })
  }

  return (
    <button
      onClick={handleClick}
      disabled={disabled || isPending}
      className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
        isFollowing
          ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          : 'bg-pink-500 text-white hover:bg-pink-600'
      } disabled:opacity-50`}
    >
      {isFollowing ? 'Following' : 'Follow'}
    </button>
  )
}
