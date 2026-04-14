import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { logout } from '@/lib/actions/auth'

export default async function Header() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let profile = null
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('username')
      .eq('id', user.id)
      .single()
    profile = data
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-pink-500">
          Cosnap
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" className="text-gray-600 hover:text-gray-900">
            Home
          </Link>
          <Link href="/search" className="text-gray-600 hover:text-gray-900">
            Search
          </Link>
          {user ? (
            <>
              <Link href="/posts/new" className="text-gray-600 hover:text-gray-900">
                Post
              </Link>
              <Link
                href={`/profile/${profile?.username || ''}`}
                className="text-gray-600 hover:text-gray-900"
              >
                Profile
              </Link>
              <form action={logout}>
                <button type="submit" className="text-gray-600 hover:text-gray-900">
                  Logout
                </button>
              </form>
            </>
          ) : (
            <Link href="/login" className="text-pink-500 font-medium hover:text-pink-600">
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
