'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function AddPatientModal({ practiceId, onClose, onSaved }: {
  practiceId: string
  onClose: () => void
  onSaved: () => void
}) {
  const [form, setForm] = useState({ name: '', species: 'Canine', breed: '', age_years: '', weight_lbs: '', owner_name: '', owner_email: '', owner_phone: '', wellness_plan: 'none' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    if (!form.name || !form.owner_name) { setError('Patient name and owner name are required'); return }
    setLoading(true)
    const { error: err } = await supabase.from('patients').insert({
      practice_id: practiceId,
      name: form.name,
      species: form.species,
      breed: form.breed,
      age_years: parseFloat(form.age_years) || 0,
      weight_lbs: parseFloat(form.weight_lbs) || 0,
      owner_name: form.owner_name,
      owner_email: form.owner_email,
      owner_phone: form.owner_phone,
      wellness_plan: form.wellness_plan,
    })
    if (err) { setError(err.message); setLoading(false); return }
    onSaved()
  }

  const f = (k: string) => form[k as keyof typeof form]
  const set = (k: string, v: string) => setForm({...form, [k]: v})

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <h2 className="font-bold text-lg text-gray-900 mb-4">Add Patient</h2>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Patient Name *</label>
              <input type="text" value={f('name')} onChange={e => set('name', e.target.value)}
                placeholder="Bella" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Species</label>
              <select value={f('species')} onChange={e => set('species', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                {['Canine', 'Feline', 'Avian', 'Exotic'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Breed</label>
              <input type="text" value={f('breed')} onChange={e => set('breed', e.target.value)}
                placeholder="Golden Retriever" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age (yrs)</label>
              <input type="number" value={f('age_years')} onChange={e => set('age_years', e.target.value)}
                placeholder="3" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Owner Name *</label>
            <input type="text" value={f('owner_name')} onChange={e => set('owner_name', e.target.value)}
              placeholder="Jane Smith" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Owner Email</label>
              <input type="email" value={f('owner_email')} onChange={e => set('owner_email', e.target.value)}
                placeholder="jane@email.com" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Wellness Plan</label>
              <select value={f('wellness_plan')} onChange={e => set('wellness_plan', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                {['none', 'basic', 'premium'].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
          </div>
        </div>
        {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm">Cancel</button>
          <button onClick={handleSave} disabled={loading} className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm font-medium disabled:opacity-50">
            {loading ? 'Saving...' : 'Add Patient'}
          </button>
        </div>
      </div>
    </div>
  )
}
