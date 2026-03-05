import Link from 'next/link'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 px-6 py-4 flex items-center justify-between max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🩺</span>
          <span className="font-bold text-xl text-gray-900">VetProfit</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="#pricing" className="text-sm text-gray-600 hover:text-gray-900">Pricing</Link>
          <Link href="#features" className="text-sm text-gray-600 hover:text-gray-900">Features</Link>
          <Link href="/dashboard" className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700">
            Try Free →
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-block bg-red-50 text-red-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
          Your practice is leaking $50K–$150K/year in missed revenue
        </div>
        <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-6">
          Know Which Services<br />
          <span className="text-emerald-600">Make You Money</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
          Service profitability intelligence for veterinary practices. Detect missed charges,
          benchmark your fees, track client lifetime value, and plug revenue leaks — all in one dashboard.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link href="/dashboard" className="bg-emerald-600 text-white px-8 py-3 rounded-lg font-semibold text-lg hover:bg-emerald-700 shadow-lg shadow-emerald-600/20">
            Start Free — 5 Patients →
          </Link>
        </div>
        <p className="text-sm text-gray-500 mt-4">No credit card required. See results with sample data in 30 seconds.</p>
      </section>

      {/* Revenue Leak Banner */}
      <section className="bg-gray-50 py-12">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="text-3xl font-bold text-red-600">5–10%</div>
              <div className="text-sm text-gray-600 mt-1">Revenue lost to missed charges</div>
              <div className="text-xs text-gray-400 mt-1">Source: AVMA</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="text-3xl font-bold text-red-600">$50K+</div>
              <div className="text-sm text-gray-600 mt-1">Average annual revenue leak</div>
              <div className="text-xs text-gray-400 mt-1">Per practice</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="text-3xl font-bold text-amber-600">68%</div>
              <div className="text-sm text-gray-600 mt-1">Practices underpricing key services</div>
              <div className="text-xs text-gray-400 mt-1">vs. regional benchmarks</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="text-3xl font-bold text-emerald-600">$29/mo</div>
              <div className="text-sm text-gray-600 mt-1">VetProfit catches it all</div>
              <div className="text-xs text-gray-400 mt-1">ROI in the first week</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">6 Intelligence Layers</h2>
        <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
          Each layer analyzes a different dimension of your practice&apos;s financial health.
          Together, they show you exactly where money is being left on the table.
        </p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            { icon: '📊', title: 'Service Profitability Matrix', desc: 'BCG-style classification: Stars (high margin + high volume), Puzzles, Workhorses, and Dogs. Know which procedures to promote and which to reprice.' },
            { icon: '🔍', title: 'Missed Charge Detection', desc: 'Flags visits missing expected charges. Dental cleaning without radiographs? Surgery without pre-anesthetic bloodwork? VetProfit catches it.' },
            { icon: '💰', title: 'Fee Benchmarking', desc: 'Compare your fee schedule against regional benchmarks. See exactly which services are underpriced and how much revenue you\'re leaving on the table.' },
            { icon: '👤', title: 'Client Lifetime Value', desc: 'A-F grade for every patient/client based on visit frequency, revenue, compliance, and retention risk. Know who\'s about to lapse.' },
            { icon: '💉', title: 'Compliance Tracker', desc: 'Which patients are overdue for vaccinations, dental cleanings, heartworm tests? Each overdue item is revenue waiting to be recaptured.' },
            { icon: '🚨', title: 'Revenue Leak Calculator', desc: 'Aggregates missed charges, underpriced services, overdue compliance, and lapsed clients into one annual dollar figure. The number that changes everything.' },
          ].map((f, i) => (
            <div key={i} className="bg-white border border-gray-100 rounded-xl p-6 hover:shadow-md transition-shadow">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-sm text-gray-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-emerald-50 py-16">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '1', title: 'Enter Your Fee Schedule', desc: 'Add your services with fees, costs, and monthly volume. Takes 10 minutes once. VetProfit pre-loads regional benchmarks.' },
              { step: '2', title: 'Log Visits & Patients', desc: 'Track visits with charges. VetProfit automatically detects missed charges, scores client value, and monitors compliance.' },
              { step: '3', title: 'See Your Revenue Leaks', desc: 'The Revenue Leak Calculator shows exactly how much you\'re losing annually — and where. Print professional reports.' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 bg-emerald-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">{s.step}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-sm text-gray-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Competitor Comparison */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Why Not Just Use Your PIMS?</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border border-gray-200 rounded-xl overflow-hidden">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-sm font-semibold text-gray-700">Feature</th>
                <th className="px-4 py-3 text-sm font-semibold text-emerald-700 bg-emerald-50">VetProfit $29/mo</th>
                <th className="px-4 py-3 text-sm font-semibold text-gray-700">Cornerstone $300+/mo</th>
                <th className="px-4 py-3 text-sm font-semibold text-gray-700">eVetPractice $200+/mo</th>
                <th className="px-4 py-3 text-sm font-semibold text-gray-700">Spreadsheets</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {[
                ['Service Profitability Matrix', '✅', '❌', '❌', '😅 Manual'],
                ['Missed Charge Detection', '✅ Automatic', '❌', '❌', '❌'],
                ['Fee Benchmarking', '✅ Regional data', '❌', '❌', '❌'],
                ['Client Lifetime Value', '✅ A-F Grades', '⚠️ Basic', '❌', '❌'],
                ['Compliance Tracking', '✅ Smart alerts', '✅', '✅', '😅 Manual'],
                ['Revenue Leak Calculator', '✅ Annual $$$', '❌', '❌', '❌'],
                ['Print Reports', '✅', '⚠️ Limited', '⚠️ Limited', '⚠️'],
                ['Price', '$29/mo', '$300+/mo', '$200+/mo', 'Free but painful'],
              ].map((row, i) => (
                <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{row[0]}</td>
                  <td className="px-4 py-3 text-sm bg-emerald-50 font-medium text-emerald-800">{row[1]}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{row[2]}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{row[3]}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{row[4]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-center text-sm text-gray-500 mt-4">
          VetProfit complements your PIMS — it doesn&apos;t replace it. Use it alongside Cornerstone, AVImark, or any practice management system.
        </p>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-gray-50 py-20">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Simple Pricing</h2>
          <p className="text-center text-gray-600 mb-12">One missed charge caught pays for a year of VetProfit.</p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: 'Starter', price: 'Free', period: '', desc: 'Try it with sample data', features: ['5 patients', 'All 6 intelligence layers', 'Sample data included', 'Basic reports'], cta: 'Start Free', highlight: false },
              { name: 'Pro', price: '$29', period: '/mo', desc: 'For single-vet practices', features: ['Unlimited patients', 'All intelligence layers', 'Print-ready reports', 'Fee benchmarking data', 'Compliance alerts', 'Priority support'], cta: 'Start Pro Trial', highlight: true },
              { name: 'Clinic', price: '$69', period: '/mo', desc: 'For multi-vet clinics', features: ['Everything in Pro', 'Multi-provider tracking', 'Team performance analytics', 'Custom report branding', 'API access', 'Dedicated support'], cta: 'Contact Us', highlight: false },
            ].map((p, i) => (
              <div key={i} className={`rounded-xl p-8 ${p.highlight ? 'bg-emerald-600 text-white ring-2 ring-emerald-600 shadow-xl' : 'bg-white border border-gray-200'}`}>
                <h3 className={`font-semibold text-lg ${p.highlight ? 'text-white' : 'text-gray-900'}`}>{p.name}</h3>
                <div className="mt-4 flex items-baseline">
                  <span className={`text-4xl font-bold ${p.highlight ? 'text-white' : 'text-gray-900'}`}>{p.price}</span>
                  <span className={`text-sm ml-1 ${p.highlight ? 'text-emerald-100' : 'text-gray-500'}`}>{p.period}</span>
                </div>
                <p className={`text-sm mt-2 ${p.highlight ? 'text-emerald-100' : 'text-gray-600'}`}>{p.desc}</p>
                <ul className="mt-6 space-y-3">
                  {p.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm">
                      <span className={p.highlight ? 'text-emerald-200' : 'text-emerald-600'}>✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/dashboard" className={`block text-center mt-8 px-4 py-2.5 rounded-lg font-medium text-sm ${p.highlight ? 'bg-white text-emerald-700 hover:bg-emerald-50' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}>
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ROI */}
      <section className="max-w-4xl mx-auto px-6 py-16 text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">The Math Is Simple</h2>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-8 max-w-xl mx-auto">
          <p className="text-lg text-gray-700">
            Average practice loses <span className="font-bold text-red-600">$50,000+/year</span> to revenue leaks.
          </p>
          <p className="text-lg text-gray-700 mt-2">
            VetProfit costs <span className="font-bold text-emerald-600">$348/year</span>.
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-4">
            That&apos;s a <span className="text-emerald-600">143x ROI</span>.
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Catching just ONE missed dental radiograph charge per week = $6,240/year recovered.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 px-6 text-center text-sm text-gray-500">
        <p>© 2026 VetProfit. Built by <a href="https://henry-the-great.com" className="text-emerald-600 hover:underline">Henry the Great</a> 🗿</p>
      </footer>
    </div>
  )
}
