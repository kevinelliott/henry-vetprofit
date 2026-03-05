'use client'
import { ServiceProfit } from '@/lib/intelligence'

const CLASS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  Star: { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200' },
  Puzzle: { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200' },
  Workhorse: { bg: 'bg-blue-50', text: 'text-blue-800', border: 'border-blue-200' },
  Dog: { bg: 'bg-red-50', text: 'text-red-800', border: 'border-red-200' },
}

const CLASS_ICONS: Record<string, string> = {
  Star: '⭐', Puzzle: '🔮', Workhorse: '🐴', Dog: '🐕'
}

const CLASS_DESC: Record<string, string> = {
  Star: 'High margin + high volume. Promote these aggressively.',
  Puzzle: 'High margin, low volume. Find ways to perform these more often.',
  Workhorse: 'High volume, lower margin. Can you reduce costs or slightly raise fees?',
  Dog: 'Low margin + low volume. Consider repricing, reducing, or dropping.',
}

export default function ServiceMatrix({ items }: { items: ServiceProfit[] }) {
  const byClass: Record<string, ServiceProfit[]> = { Star: [], Puzzle: [], Workhorse: [], Dog: [] }
  items.forEach(i => byClass[i.classification].push(i))

  const totalAnnualRevenue = items.reduce((s, i) => s + i.annualRevenue, 0)
  const totalAnnualProfit = items.reduce((s, i) => s + i.annualProfit, 0)

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Service Profitability Matrix</h2>
        <p className="text-sm text-gray-500">BCG-style classification based on margin and volume. See exactly which services drive your practice.</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(['Star', 'Puzzle', 'Workhorse', 'Dog'] as const).map(cls => {
          const clsItems = byClass[cls]
          const c = CLASS_COLORS[cls]
          return (
            <div key={cls} className={`${c.bg} border ${c.border} rounded-xl p-4`}>
              <div className="text-2xl mb-1">{CLASS_ICONS[cls]}</div>
              <div className={`text-lg font-bold ${c.text}`}>{clsItems.length} {cls}{clsItems.length !== 1 ? 's' : ''}</div>
              <div className={`text-xs ${c.text} opacity-80 mt-1`}>{CLASS_DESC[cls].split('.')[0]}</div>
            </div>
          )
        })}
      </div>

      {/* Revenue summary */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex gap-8">
        <div>
          <div className="text-sm text-gray-500">Est. Annual Revenue</div>
          <div className="text-2xl font-bold text-gray-900">${totalAnnualRevenue.toLocaleString()}</div>
        </div>
        <div>
          <div className="text-sm text-gray-500">Est. Annual Profit</div>
          <div className="text-2xl font-bold text-emerald-600">${totalAnnualProfit.toLocaleString()}</div>
        </div>
        <div>
          <div className="text-sm text-gray-500">Overall Margin</div>
          <div className="text-2xl font-bold text-gray-900">
            {totalAnnualRevenue > 0 ? ((totalAnnualProfit / totalAnnualRevenue) * 100).toFixed(1) : 0}%
          </div>
        </div>
      </div>

      {/* Table by class */}
      {(['Star', 'Puzzle', 'Workhorse', 'Dog'] as const).map(cls => {
        const clsItems = byClass[cls]
        if (clsItems.length === 0) return null
        const c = CLASS_COLORS[cls]
        return (
          <div key={cls}>
            <div className={`flex items-center gap-2 mb-3`}>
              <span className="text-xl">{CLASS_ICONS[cls]}</span>
              <h3 className="font-semibold text-gray-900">{cls}s</h3>
              <span className="text-sm text-gray-500">— {CLASS_DESC[cls]}</span>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className={`${c.bg}`}>
                  <tr>
                    <th className="px-4 py-2.5 text-left font-medium text-gray-700">Service</th>
                    <th className="px-4 py-2.5 text-left font-medium text-gray-700">Category</th>
                    <th className="px-4 py-2.5 text-right font-medium text-gray-700">Fee</th>
                    <th className="px-4 py-2.5 text-right font-medium text-gray-700">Cost</th>
                    <th className="px-4 py-2.5 text-right font-medium text-gray-700">Margin</th>
                    <th className="px-4 py-2.5 text-right font-medium text-gray-700">Vol/mo</th>
                    <th className="px-4 py-2.5 text-right font-medium text-gray-700">Annual Profit</th>
                    <th className="px-4 py-2.5 text-center font-medium text-gray-700">Pricing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {clsItems.sort((a, b) => b.annualProfit - a.annualProfit).map(item => (
                    <tr key={item.service.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{item.service.name}</td>
                      <td className="px-4 py-3 text-gray-600">{item.service.category}</td>
                      <td className="px-4 py-3 text-right text-gray-900">${item.service.your_fee}</td>
                      <td className="px-4 py-3 text-right text-gray-600">${item.service.avg_cost}</td>
                      <td className="px-4 py-3 text-right">
                        <span className={`font-medium ${item.marginPct >= 50 ? 'text-emerald-600' : item.marginPct >= 30 ? 'text-amber-600' : 'text-red-600'}`}>
                          {item.marginPct.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-gray-900">{item.service.monthly_volume}</td>
                      <td className="px-4 py-3 text-right font-medium text-gray-900">${item.annualProfit.toLocaleString()}</td>
                      <td className="px-4 py-3 text-center">
                        {item.pricingStatus === 'underpriced' && (
                          <span className="bg-red-100 text-red-700 text-xs px-2 py-0.5 rounded-full">
                            Underpriced −${item.pricingGap > 0 ? Math.round(item.pricingGap / 1000) + 'K/yr' : ''}
                          </span>
                        )}
                        {item.pricingStatus === 'competitive' && (
                          <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">Competitive</span>
                        )}
                        {item.pricingStatus === 'premium' && (
                          <span className="bg-emerald-100 text-emerald-700 text-xs px-2 py-0.5 rounded-full">Premium</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      })}
    </div>
  )
}
