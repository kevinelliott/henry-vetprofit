'use client'
import { RevenueLeak as RevLeakType } from '@/lib/intelligence'

export default function RevenueLeak({ leak }: { leak: RevLeakType }) {
  const categories = [
    { label: 'Missed Charges (annualized)', value: leak.missedChargesAnnual, icon: '🔍', color: 'red', desc: 'Charges not captured at time of service' },
    { label: 'Underpriced Services', value: leak.underpricedServicesAnnual, icon: '💰', color: 'amber', desc: 'Revenue gap vs regional benchmarks' },
    { label: 'Overdue Compliance', value: leak.overdueComplianceRevenue, icon: '💉', color: 'orange', desc: 'Revenue from overdue/never-done preventive care' },
    { label: 'Lapsed Client Revenue', value: leak.lapsedClientRevenue, icon: '👤', color: 'purple', desc: 'Annual value of at-risk/lapsed clients' },
  ]

  const colorClasses: Record<string, { bar: string; bg: string; text: string }> = {
    red: { bar: 'bg-red-500', bg: 'bg-red-50', text: 'text-red-700' },
    amber: { bar: 'bg-amber-400', bg: 'bg-amber-50', text: 'text-amber-700' },
    orange: { bar: 'bg-orange-500', bg: 'bg-orange-50', text: 'text-orange-700' },
    purple: { bar: 'bg-purple-500', bg: 'bg-purple-50', text: 'text-purple-700' },
  }

  const maxVal = Math.max(...categories.map(c => c.value), 1)

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Revenue Leak Calculator</h2>
        <p className="text-sm text-gray-500">Your estimated annual revenue leakage across four dimensions. This is money you&apos;re generating but not capturing.</p>
      </div>

      {/* Big number */}
      <div className="bg-gradient-to-br from-red-50 to-red-100 border border-red-200 rounded-2xl p-8 text-center">
        <p className="text-sm font-medium text-red-600 uppercase tracking-wider mb-2">Total Estimated Annual Revenue Leak</p>
        <p className="text-6xl font-bold text-red-700">${Math.round(leak.totalAnnualLeak).toLocaleString()}</p>
        <p className="text-sm text-red-500 mt-3">
          Across missed charges, underpriced services, compliance gaps, and lapsed clients
        </p>
        <div className="mt-6 inline-block bg-white border border-red-200 rounded-xl px-6 py-3">
          <span className="text-sm text-gray-600">VetProfit costs </span>
          <span className="font-bold text-emerald-600">$348/year</span>
          <span className="text-sm text-gray-600"> — that&apos;s a </span>
          <span className="font-bold text-gray-900">
            {leak.totalAnnualLeak > 0 ? `${Math.round(leak.totalAnnualLeak / 348)}x` : '∞'} ROI
          </span>
        </div>
      </div>

      {/* Breakdown */}
      <div className="space-y-4">
        {categories.map(cat => {
          const c = colorClasses[cat.color]
          const pct = (cat.value / maxVal) * 100
          return (
            <div key={cat.label} className={`${c.bg} border border-${cat.color}-200 rounded-xl p-5`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{cat.icon}</span>
                  <div>
                    <div className={`font-semibold ${c.text}`}>{cat.label}</div>
                    <div className="text-xs text-gray-500">{cat.desc}</div>
                  </div>
                </div>
                <div className={`text-2xl font-bold ${c.text}`}>${Math.round(cat.value).toLocaleString()}</div>
              </div>
              <div className="h-2 bg-white rounded-full">
                <div className={`h-2 ${c.bar} rounded-full transition-all`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
      </div>

      {/* Action plan */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h3 className="font-semibold text-gray-900 mb-4">📋 90-Day Action Plan</h3>
        <div className="space-y-3 text-sm">
          <div className="flex items-start gap-3">
            <span className="bg-red-100 text-red-700 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">1</span>
            <div>
              <div className="font-medium text-gray-900">Fix Charge Capture (Week 1–2)</div>
              <div className="text-gray-600">Review the Missed Charges panel. Create visit-type checklists for each procedure type. Train staff to confirm all expected charges are captured before client checkout.</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="bg-amber-100 text-amber-700 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">2</span>
            <div>
              <div className="font-medium text-gray-900">Review Fee Schedule (Week 2–4)</div>
              <div className="text-gray-600">Check the Service Matrix for underpriced services. Raise fees on Puzzle services to benchmark mid. Even a $5–$10 increase on high-volume services adds thousands annually.</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="bg-orange-100 text-orange-700 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">3</span>
            <div>
              <div className="font-medium text-gray-900">Compliance Outreach (Week 3–6)</div>
              <div className="text-gray-600">Contact all clients with overdue compliance items. A simple reminder call converts at 30–50%. The compliance panel shows exactly who to call and what they&apos;re due for.</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="bg-purple-100 text-purple-700 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">4</span>
            <div>
              <div className="font-medium text-gray-900">Lapsed Client Reactivation (Month 2–3)</div>
              <div className="text-gray-600">The Client Value panel shows every client at high lapse risk. Send a reactivation offer (free nail trim, discounted exam). Re-engaging even 20% of at-risk clients recovers significant annual revenue.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
