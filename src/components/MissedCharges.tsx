'use client'
import { MissedCharge } from '@/lib/intelligence'

export default function MissedChargesPanel({ charges }: { charges: MissedCharge[] }) {
  const totalLoss = charges.reduce((s, c) => s + c.estimatedLoss, 0)
  const annualizedLoss = totalLoss * 4

  if (charges.length === 0) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-12 text-center">
        <div className="text-5xl mb-4">✅</div>
        <h3 className="font-semibold text-emerald-800 text-lg mb-2">No missed charges detected</h3>
        <p className="text-emerald-600 text-sm">All recent visits appear to have complete charge capture. Great work!</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Missed Charge Detection</h2>
        <p className="text-sm text-gray-500">Visits where expected charges were not recorded based on visit type protocols.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="text-2xl font-bold text-red-700">{charges.length}</div>
          <div className="text-sm text-red-600">Visits with missed charges</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="text-2xl font-bold text-red-700">${totalLoss.toFixed(0)}</div>
          <div className="text-sm text-red-600">Estimated recent loss</div>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="text-2xl font-bold text-amber-700">${annualizedLoss.toLocaleString()}</div>
          <div className="text-sm text-amber-600">Annualized if uncorrected</div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Patient</th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Visit Date</th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Type</th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Missing Charges</th>
              <th className="px-4 py-3 text-right font-medium text-gray-700">Est. Loss</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {charges.map(c => (
              <tr key={c.visitId} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{c.patientName}</td>
                <td className="px-4 py-3 text-gray-600">{c.visitDate}</td>
                <td className="px-4 py-3">
                  <span className="bg-purple-100 text-purple-700 text-xs px-2 py-0.5 rounded-full">{c.visitType}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {c.missing.map(m => (
                      <span key={m} className="bg-red-100 text-red-700 text-xs px-2 py-0.5 rounded-full">{m}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-right font-medium text-red-600">${c.estimatedLoss.toFixed(0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm">
        <p className="text-blue-800 font-medium mb-1">💡 How to use this</p>
        <p className="text-blue-700">Review each flagged visit and update your records if charges were genuinely omitted. The AVMA estimates missed charges reduce revenue by 5–10% annually — this panel helps you plug that leak systematically.</p>
      </div>
    </div>
  )
}
