'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'

const SESSION_KEY = 'trackmeSession'

export default function Login() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = username.trim().replace(/\s+/g, '-').toLowerCase()
    if (clean.length < 2) {
      setError('Please choose a username with at least 2 characters.')
      return
    }
    setLoading(true)
    localStorage.setItem(SESSION_KEY, clean)
    localStorage.setItem('leggetCurrentUser', clean)
    router.push('/')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-card p-8 rounded-2xl border border-border shadow-lg">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center shadow-lg shadow-red-200/50">
              <span className="text-white font-bold text-sm">T</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">TrackMe</h1>
              <p className="text-xs text-muted-foreground">Your personal interview prep dashboard</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                Username
              </label>
              <input
                type="text"
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g., abhis"
                className="w-full px-4 py-3 rounded-lg border border-border bg-white/50 focus:border-red-500 focus:ring-2 focus:ring-red-200 outline-none text-foreground transition-all"
                autoComplete="username"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Your data is stored in this browser under your username. Pick a unique name so your dashboard stays separate.
              </p>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium shadow-lg shadow-red-200/40 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : 'Create my dashboard'}
            </button>
          </form>

          <p className="mt-6 text-xs text-muted-foreground text-center">
            Tip: use the same username on your phone and computer to see the same data (stored per browser).
          </p>
        </div>
      </div>
    </div>
  )
}
