'use client'
import { ComplianceReport, Patient } from '@/lib/intelligence'

const STATUS_COLORS: Record<string, string> = {
  current: 'bg-emerald-100 text-emerald-700',
  due_soon: 'bg-amber-100 text-amber-700',
  overdue: 'bg-red-100 text-red-700',
  never: 'bg-gray-100 text-gray-600',
}

export default function CompliancePanel({ report, patients }: { report: ComplianceReport; patients: Patient[] }) {
  const patientMap = new Map(patients.map(p => [p.id, p]))
  const sortOrder: Record<string, number> = { overdue: 0, never: 1, due_soon: 2, current: 3 }
  const sorted = [...report.items].sort((a, b) => (sortOrder[a.status] ?? 4) - (sortOrder[b.status] ?? 4))

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Compliance Tracker</h2>
        <p className="text-sm text-gray-500">Vaccinations, tests, and preventive care — track which patients are overdue and recapture that revenue.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-emerald-700">{report.current}</div>
          <div className="text-sm text-emerald-600 mt-1">✅ Current</div>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-amber-700">{report.dueSoon}</div>
          <div className="text-sm text-amber-600 mt-1">⏰ Due Soon</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-red-700">{report.overdue}</div>
          <div className="text-sm text-red-600 mt-1">🚨 Overdue</div>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-gray-700">{report.never}</div>
          <div className="text-sm text-gray-600 mt-1">❌ Never Done</div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 flex gap-8">
        <div>
          <div className="text-sm text-gray-500">Compliance Rate</div>
          <div className="text-2xl font-bold text-gray-900">{report.complianceRate.toFixed(0)}%</div>
        </div>
        <div>
          <div className="text-sm text-gray-500">Recapturable Revenue</div>
          <div className="text-2xl font-bold text-emerald-600">${report.overdueRevenue.toFixed(0)}</div>
          <div className="text-xs text-gray-400">From overdue + never-done items</div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Patient</th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Owner</th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Type</th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Item</th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Last Done</th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Next Due</th>
              <th className="px-4 py-3 text-center font-medium text-gray-700">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sorted.map(item => {
              const patient = patientMap.get(item.patient_id)
              return (
                <tr key={item.id} className={`hover:bg-gray-50 ${item.status === 'overdue' || item.status === 'never' ? 'bg-red-50/30' : ''}`}>
                  <td className="px-4 py-3 font-medium text-gray-900">{patient?.name || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{patient?.owner_name || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{item.item_type}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{item.item_name}</td>
                  <td className="px-4 py-3 text-gray-600">{item.last_completed || 'Never'}</td>
                  <td className="px-4 py-3 text-gray-600">{item.next_due || '—'}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${STATUS_COLORS[item.status] || 'bg-gray-100 text-gray-600'}`}>
                      {item.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
