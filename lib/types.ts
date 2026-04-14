export type UserRole = 'cosplayer' | 'photographer' | 'fan'

export type Profile = {
  id: string
  username: string
  display_name: string
  role: UserRole
  bio: string | null
  profile_image_url: string | null
  country: string | null
  language: string | null
  created_at: string
  updated_at: string
}

export type Post = {
  id: string
  user_id: string
  image_url: string
  title: string | null
  caption: string | null
  work_name: string
  character_name: string
  location_name: string
  location_lat: number | null
  location_lng: number | null
  location_place_id: string | null
  created_at: string
  updated_at: string
}

export type PostWithProfile = Post & {
  profiles: Pick<Profile, 'username' | 'display_name' | 'profile_image_url'>
  like_count: number
  liked_by_user: boolean
}

export type Like = {
  id: string
  user_id: string
  post_id: string
  created_at: string
}

export type Follow = {
  id: string
  follower_user_id: string
  following_user_id: string
  created_at: string
}
