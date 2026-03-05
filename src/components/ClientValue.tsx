'use client'
import { ClientLTV } from '@/lib/intelligence'

const RISK_COLORS = {
  low: 'bg-emerald-100 text-emerald-700',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-orange-100 text-orange-700',
  critical: 'bg-red-100 text-red-700',
}

const GRADE_COLORS: Record<string, string> = {
  A: 'text-emerald-600', B: 'text-blue-600', C: 'text-amber-600', D: 'text-orange-600', F: 'text-red-600',
}

export default function ClientValue({ items }: { items: ClientLTV[] }) {
  const sorted = [...items].sort((a, b) => b.estimatedAnnualValue - a.estimatedAnnualValue)
  const atRisk = items.filter(c => c.riskLevel === 'high' || c.riskLevel === 'critical')
  const totalAnnualValue = items.reduce((s, c) => s + c.estimatedAnnualValue, 0)
  const atRiskValue = atRisk.reduce((s, c) => s + c.estimatedAnnualValue, 0)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Client Lifetime Value</h2>
        <p className="text-sm text-gray-500">A-F grade for every patient based on visit frequency, revenue, compliance, and retention risk.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
          <div className="text-2xl font-bold text-emerald-700">${Math.round(totalAnnualValue).toLocaleString()}</div>
          <div className="text-sm text-emerald-600">Est. Annual Client Revenue</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="text-2xl font-bold text-red-700">{atRisk.length}</div>
          <div className="text-sm text-red-600">Clients at high lapse risk</div>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="text-2xl font-bold text-amber-700">${Math.round(atRiskValue).toLocaleString()}</div>
          <div className="text-sm text-amber-600">Annual revenue at risk</div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Patient</th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Owner</th>
              <th className="px-4 py-3 text-center font-medium text-gray-700">Grade</th>
              <th className="px-4 py-3 text-right font-medium text-gray-700">Total Revenue</th>
              <th className="px-4 py-3 text-right font-medium text-gray-700">Visits/Yr</th>
              <th className="px-4 py-3 text-right font-medium text-gray-700">Days Since Visit</th>
              <th className="px-4 py-3 text-center font-medium text-gray-700">Risk</th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Wellness</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sorted.map(c => (
              <tr key={c.patient.id} className={`hover:bg-gray-50 ${(c.riskLevel === 'high' || c.riskLevel === 'critical') ? 'bg-red-50/40' : ''}`}>
                <td className="px-4 py-3 font-medium text-gray-900">
                  {c.patient.name}
                  <span className="text-xs text-gray-400 ml-1">({c.patient.species})</span>
                </td>
                <td className="px-4 py-3 text-gray-600">{c.patient.owner_name}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`text-xl font-bold ${GRADE_COLORS[c.grade] || 'text-gray-600'}`}>{c.grade}</span>
                </td>
                <td className="px-4 py-3 text-right font-medium text-gray-900">${c.totalRevenue.toFixed(0)}</td>
                <td className="px-4 py-3 text-right text-gray-600">{c.visitsPerYear.toFixed(1)}</td>
                <td className="px-4 py-3 text-right">
                  <span className={c.daysSinceLastVisit > 270 ? 'text-red-600 font-medium' : c.daysSinceLastVisit > 180 ? 'text-amber-600' : 'text-gray-600'}>
                    {c.daysSinceLastVisit === 999 ? 'Never' : `${c.daysSinceLastVisit}d`}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${RISK_COLORS[c.riskLevel]}`}>
                    {c.riskLevel}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs capitalize ${c.patient.wellness_plan === 'none' ? 'text-gray-400' : 'text-emerald-600 font-medium'}`}>
                    {c.patient.wellness_plan === 'none' ? 'None' : c.patient.wellness_plan}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
