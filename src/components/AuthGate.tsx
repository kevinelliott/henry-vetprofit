'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function AuthGate({ onSuccess }: { onSuccess: (userId: string, email: string) => void }) {
  const [mode, setMode] = useState<'login' | 'signup'>('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [practice, setPractice] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (mode === 'signup') {
      const { data, error: err } = await supabase.auth.signUp({ email, password })
      if (err) { setError(err.message); setLoading(false); return }
      if (data.user) {
        // Create practice record
        await supabase.from('practices').insert({
          user_id: data.user.id,
          name: practice || 'My Veterinary Practice',
        })
        onSuccess(data.user.id, email)
      }
    } else {
      const { data, error: err } = await supabase.auth.signInWithPassword({ email, password })
      if (err) { setError(err.message); setLoading(false); return }
      if (data.user) onSuccess(data.user.id, email)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      <Link href="/" className="flex items-center gap-2 mb-8">
        <span className="text-3xl">🩺</span>
        <span className="text-2xl font-bold text-gray-900">VetProfit</span>
      </Link>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 w-full max-w-md">
        <h1 className="text-xl font-bold text-gray-900 mb-1">
          {mode === 'signup' ? 'Start your free account' : 'Welcome back'}
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          {mode === 'signup' ? '5 patients free. No credit card required.' : 'Sign in to your VetProfit dashboard.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Practice Name</label>
              <input
                type="text"
                value={practice}
                onChange={e => setPractice(e.target.value)}
                placeholder="Happy Paws Veterinary Clinic"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="dr.smith@happypaws.com"
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 text-white rounded-lg py-2.5 font-medium text-sm hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? 'Loading...' : mode === 'signup' ? 'Create Account →' : 'Sign In →'}
          </button>
        </form>

        <p className="text-sm text-center text-gray-500 mt-4">
          {mode === 'signup' ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')} className="text-emerald-600 font-medium hover:underline">
            {mode === 'signup' ? 'Sign in' : 'Sign up free'}
          </button>
        </p>
      </div>

      <p className="text-xs text-gray-400 mt-6 text-center">
        Or <Link href="/dashboard" className="underline">explore with sample data</Link> without signing in.
      </p>
    </div>
  )
}
