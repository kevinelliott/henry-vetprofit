'use client'
import { PracticeHealth, ServiceProfit, MissedCharge, ComplianceReport, ClientLTV } from '@/lib/intelligence'

interface Props {
  health: PracticeHealth
  serviceProfit: ServiceProfit[]
  missedCharges: MissedCharge[]
  compliance: ComplianceReport
  clientLTV: ClientLTV[]
}

export default function PracticeScore({ health, serviceProfit, missedCharges, compliance, clientLTV }: Props) {
  const stars = serviceProfit.filter(s => s.classification === 'Star').length
  const dogs = serviceProfit.filter(s => s.classification === 'Dog').length
  const underpriced = serviceProfit.filter(s => s.pricingStatus === 'underpriced').length
  const atRisk = clientLTV.filter(c => c.riskLevel === 'high' || c.riskLevel === 'critical').length

  return (
    <div className="space-y-8">
      {/* Score card */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Practice Health Score</h2>
          <div className="flex items-center gap-6 mb-6">
            <div className="text-6xl font-bold text-emerald-600">{health.grade}</div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{health.score}<span className="text-base text-gray-500">/100</span></div>
              <div className="text-sm text-gray-500 mt-1">Based on 5 dimensions</div>
            </div>
          </div>
          <div className="space-y-3">
            {health.factors.map((f, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700">{f.name}</span>
                  <span className="font-medium text-gray-900">{f.score}/{f.max}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full">
                  <div
                    className={`h-2 rounded-full ${f.score >= f.max * 0.7 ? 'bg-emerald-500' : f.score >= f.max * 0.4 ? 'bg-amber-400' : 'bg-red-400'}`}
                    style={{ width: `${(f.score / f.max) * 100}%` }}
                  />
                </div>
                <div className="text-xs text-gray-400 mt-0.5">{f.detail}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Key Alerts */}
        <div className="space-y-4">
          <h2 className="font-semibold text-gray-900">Priority Alerts</h2>
          {missedCharges.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <span className="text-2xl">🔍</span>
                <div>
                  <div className="font-semibold text-red-800">{missedCharges.length} visits with missed charges</div>
                  <div className="text-sm text-red-600 mt-1">
                    Est. ${missedCharges.reduce((s, m) => s + m.estimatedLoss, 0).toFixed(0)} in uncaptured revenue from recent visits
                  </div>
                  <div className="text-xs text-red-400 mt-1">Most common: {missedCharges[0]?.missing[0] || 'N/A'}</div>
                </div>
              </div>
            </div>
          )}
          {underpriced > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <span className="text-2xl">💰</span>
                <div>
                  <div className="font-semibold text-amber-800">{underpriced} services underpriced vs benchmarks</div>
                  <div className="text-sm text-amber-600 mt-1">
                    Review fee schedule — you may be leaving significant annual revenue uncaptured
                  </div>
                </div>
              </div>
            </div>
          )}
          {(compliance.overdue + compliance.never) > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <span className="text-2xl">💉</span>
                <div>
                  <div className="font-semibold text-orange-800">{compliance.overdue + compliance.never} compliance items need attention</div>
                  <div className="text-sm text-orange-600 mt-1">
                    {compliance.overdue} overdue, {compliance.never} never completed — est. ${compliance.overdueRevenue.toFixed(0)} in recapturable revenue
                  </div>
                </div>
              </div>
            </div>
          )}
          {atRisk > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <span className="text-2xl">👤</span>
                <div>
                  <div className="font-semibold text-blue-800">{atRisk} clients at high lapse risk</div>
                  <div className="text-sm text-blue-600 mt-1">Haven&apos;t visited in 270+ days — reach out now to retain them</div>
                </div>
              </div>
            </div>
          )}
          {missedCharges.length === 0 && underpriced === 0 && compliance.overdue === 0 && atRisk === 0 && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">✅</span>
                <div>
                  <div className="font-semibold text-emerald-800">No critical issues found</div>
                  <div className="text-sm text-emerald-600 mt-1">Your practice is operating efficiently. Keep it up!</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
          <div className="text-3xl font-bold text-emerald-600">{stars}</div>
          <div className="text-sm text-gray-600 mt-1">⭐ Star Services</div>
          <div className="text-xs text-gray-400">High margin + high volume</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
          <div className="text-3xl font-bold text-red-600">{dogs}</div>
          <div className="text-sm text-gray-600 mt-1">🐕 Dog Services</div>
          <div className="text-xs text-gray-400">Low margin + low volume</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
          <div className="text-3xl font-bold text-blue-600">{clientLTV.length}</div>
          <div className="text-sm text-gray-600 mt-1">Active Patients</div>
          <div className="text-xs text-gray-400">{atRisk} at lapse risk</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
          <div className="text-3xl font-bold text-amber-600">{Math.round(compliance.complianceRate)}%</div>
          <div className="text-sm text-gray-600 mt-1">Compliance Rate</div>
          <div className="text-xs text-gray-400">{compliance.overdue + compliance.never} items flagged</div>
        </div>
      </div>
    </div>
  )
}
