'use client'

import { useState } from 'react'
import { createPost } from '@/lib/actions/posts'

export default function NewPostPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      setPreview(URL.createObjectURL(file))
    }
  }

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    const result = await createPost(formData)
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">New Post</h1>
      <form action={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Photo *
          </label>
          {preview && (
            <img
              src={preview}
              alt="Preview"
              className="w-full max-h-96 object-contain rounded-lg mb-2"
            />
          )}
          <input
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            required
            onChange={handleImageChange}
            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-pink-50 file:text-pink-500 file:font-medium hover:file:bg-pink-100"
          />
        </div>
        <div>
          <label htmlFor="work_name" className="block text-sm font-medium text-gray-700 mb-1">
            Work / Series Name *
          </label>
          <input
            id="work_name"
            name="work_name"
            type="text"
            required
            placeholder="e.g. Demon Slayer"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
        </div>
        <div>
          <label htmlFor="character_name" className="block text-sm font-medium text-gray-700 mb-1">
            Character Name *
          </label>
          <input
            id="character_name"
            name="character_name"
            type="text"
            required
            placeholder="e.g. Nezuko"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
        </div>
        <div>
          <label htmlFor="location_name" className="block text-sm font-medium text-gray-700 mb-1">
            Location *
          </label>
          <input
            id="location_name"
            name="location_name"
            type="text"
            required
            placeholder="e.g. Asakusa"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
        </div>
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Title
          </label>
          <input
            id="title"
            name="title"
            type="text"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
        </div>
        <div>
          <label htmlFor="caption" className="block text-sm font-medium text-gray-700 mb-1">
            Caption
          </label>
          <textarea
            id="caption"
            name="caption"
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 bg-pink-500 text-white rounded-lg font-medium hover:bg-pink-600 disabled:opacity-50"
        >
          {loading ? 'Posting...' : 'Post'}
        </button>
      </form>
    </div>
  )
}
