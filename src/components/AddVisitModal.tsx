'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Patient, Service } from '@/lib/intelligence'

const VISIT_TYPES = ['Wellness', 'Sick', 'Emergency', 'Surgery', 'Dental', 'Follow-up']

export default function AddVisitModal({ practiceId, patients, services, onClose, onSaved }: {
  practiceId: string
  patients: Patient[]
  services: Service[]
  onClose: () => void
  onSaved: () => void
}) {
  const [patientId, setPatientId] = useState('')
  const [visitDate, setVisitDate] = useState(new Date().toISOString().split('T')[0])
  const [visitType, setVisitType] = useState('Wellness')
  const [selectedServices, setSelectedServices] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const toggleService = (id: string) => {
    setSelectedServices(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id])
  }

  const handleSave = async () => {
    if (!patientId) { setError('Select a patient'); return }
    setLoading(true)

    const charges = selectedServices.map(id => {
      const svc = services.find(s => s.id === id)!
      return { service_id: id, service_name: svc.name, fee: svc.your_fee, cost: svc.avg_cost }
    })

    const totalRevenue = charges.reduce((s, c) => s + c.fee, 0)
    const totalCost = charges.reduce((s, c) => s + c.cost, 0)

    const { error: err } = await supabase.from('visits').insert({
      practice_id: practiceId,
      patient_id: patientId,
      visit_date: visitDate,
      visit_type: visitType,
      charges,
      total_revenue: totalRevenue,
      total_cost: totalCost,
      notes,
    })

    if (err) { setError(err.message); setLoading(false); return }

    // Update patient last_visit
    await supabase.from('patients').update({ last_visit: visitDate }).eq('id', patientId)

    onSaved()
  }

  const selectedTotal = selectedServices.reduce((sum, id) => {
    const svc = services.find(s => s.id === id)
    return sum + (svc?.your_fee || 0)
  }, 0)

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <h2 className="font-bold text-lg text-gray-900 mb-4">Log Visit</h2>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Patient *</label>
            <select value={patientId} onChange={e => setPatientId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">Select patient...</option>
              {patients.map(p => <option key={p.id} value={p.id}>{p.name} ({p.owner_name})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Visit Date</label>
              <input type="date" value={visitDate} onChange={e => setVisitDate(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Visit Type</label>
              <select value={visitType} onChange={e => setVisitType(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                {VISIT_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Services Rendered</label>
            <div className="border border-gray-200 rounded-lg p-3 max-h-48 overflow-y-auto space-y-1">
              {services.length === 0 && <p className="text-sm text-gray-400">Add services first</p>}
              {services.map(svc => (
                <label key={svc.id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
                  <input type="checkbox" checked={selectedServices.includes(svc.id)}
                    onChange={() => toggleService(svc.id)} className="rounded" />
                  <span className="text-sm text-gray-900 flex-1">{svc.name}</span>
                  <span className="text-sm font-medium text-gray-600">${svc.your_fee}</span>
                </label>
              ))}
            </div>
            {selectedTotal > 0 && (
              <div className="mt-2 text-sm font-medium text-emerald-700">
                Total: ${selectedTotal.toFixed(2)}
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none" />
          </div>
        </div>
        {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm">Cancel</button>
          <button onClick={handleSave} disabled={loading} className="flex-1 bg-purple-600 text-white rounded-lg py-2 text-sm font-medium disabled:opacity-50">
            {loading ? 'Saving...' : 'Log Visit'}
          </button>
        </div>
      </div>
    </div>
  )
}
