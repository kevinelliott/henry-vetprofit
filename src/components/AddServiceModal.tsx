'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

const CATEGORIES = ['Exam', 'Surgery', 'Dental', 'Lab', 'Imaging', 'Vaccination', 'Wellness', 'Emergency']

export default function AddServiceModal({ practiceId, onClose, onSaved }: {
  practiceId: string
  onClose: () => void
  onSaved: () => void
}) {
  const [form, setForm] = useState({ name: '', category: 'Exam', your_fee: '', avg_cost: '', benchmark_mid: '', monthly_volume: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    if (!form.name || !form.your_fee) { setError('Name and fee are required'); return }
    setLoading(true)
    const { error: err } = await supabase.from('services').insert({
      practice_id: practiceId,
      name: form.name,
      category: form.category,
      your_fee: parseFloat(form.your_fee) || 0,
      avg_cost: parseFloat(form.avg_cost) || 0,
      benchmark_mid: parseFloat(form.benchmark_mid) || 0,
      monthly_volume: parseInt(form.monthly_volume) || 0,
    })
    if (err) { setError(err.message); setLoading(false); return }
    onSaved()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <h2 className="font-bold text-lg text-gray-900 mb-4">Add Service</h2>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Service Name *</label>
            <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
              placeholder="e.g. Comprehensive Exam" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Your Fee ($) *</label>
              <input type="number" value={form.your_fee} onChange={e => setForm({...form, your_fee: e.target.value})}
                placeholder="55" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Avg Cost ($)</label>
              <input type="number" value={form.avg_cost} onChange={e => setForm({...form, avg_cost: e.target.value})}
                placeholder="12" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Regional Benchmark ($)</label>
              <input type="number" value={form.benchmark_mid} onChange={e => setForm({...form, benchmark_mid: e.target.value})}
                placeholder="65" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Volume</label>
              <input type="number" value={form.monthly_volume} onChange={e => setForm({...form, monthly_volume: e.target.value})}
                placeholder="20" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
        </div>
        {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm">Cancel</button>
          <button onClick={handleSave} disabled={loading} className="flex-1 bg-emerald-600 text-white rounded-lg py-2 text-sm font-medium disabled:opacity-50">
            {loading ? 'Saving...' : 'Save Service'}
          </button>
        </div>
      </div>
    </div>
  )
}
