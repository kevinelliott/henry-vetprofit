'use client'
export const dynamic = 'force-dynamic'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import {
  generateSampleData,
  classifyServices,
  detectMissedCharges,
  calculateClientLTV,
  analyzeCompliance,
  calculateRevenueLeak,
  calculatePracticeHealth,
  Service, Patient, Visit, ComplianceItem,
} from '@/lib/intelligence'
import AuthGate from '@/components/AuthGate'
import ServiceMatrix from '@/components/ServiceMatrix'
import MissedCharges from '@/components/MissedCharges'
import ClientValue from '@/components/ClientValue'
import CompliancePanel from '@/components/CompliancePanel'
import RevenueLeak from '@/components/RevenueLeak'
import PracticeScore from '@/components/PracticeScore'
import AddServiceModal from '@/components/AddServiceModal'
import AddPatientModal from '@/components/AddPatientModal'
import AddVisitModal from '@/components/AddVisitModal'
import Link from 'next/link'

type Tab = 'overview' | 'services' | 'missed' | 'clients' | 'compliance' | 'leak'

export default function DashboardPage() {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [useSampleData, setUseSampleData] = useState(false)

  const [services, setServices] = useState<Service[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [visits, setVisits] = useState<Visit[]>([])
  const [complianceItems, setComplianceItems] = useState<ComplianceItem[]>([])
  const [practiceId, setPracticeId] = useState<string | null>(null)
  const [practiceName, setPracticeName] = useState('My Practice')

  const [tab, setTab] = useState<Tab>('overview')
  const [showAddService, setShowAddService] = useState(false)
  const [showAddPatient, setShowAddPatient] = useState(false)
  const [showAddVisit, setShowAddVisit] = useState(false)

  const loadData = useCallback(async (userId: string) => {
    // Get or create practice
    let { data: practice } = await supabase
      .from('practices')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (!practice) {
      const { data: newPractice } = await supabase
        .from('practices')
        .insert({ user_id: userId, name: 'My Veterinary Practice' })
        .select()
        .single()
      practice = newPractice
    }

    if (!practice) return
    setPracticeId(practice.id)
    setPracticeName(practice.name)

    const [svcRes, patRes, visRes, compRes] = await Promise.all([
      supabase.from('services').select('*').eq('practice_id', practice.id),
      supabase.from('patients').select('*').eq('practice_id', practice.id),
      supabase.from('visits').select('*').eq('practice_id', practice.id),
      supabase.from('compliance_items').select('*').eq('practice_id', practice.id),
    ])

    const svcs = (svcRes.data || []) as Service[]
    const pats = (patRes.data || []) as Patient[]
    const vis = (visRes.data || []) as Visit[]
    const comp = (compRes.data || []) as ComplianceItem[]

    if (svcs.length === 0 && pats.length === 0) {
      // Load sample data for demo
      const sample = generateSampleData()
      setServices(sample.services)
      setPatients(sample.patients)
      setVisits(sample.visits)
      setComplianceItems(sample.complianceItems)
      setUseSampleData(true)
    } else {
      setServices(svcs)
      setPatients(pats)
      setVisits(vis)
      setComplianceItems(comp)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email! })
        loadData(session.user.id)
      } else {
        setLoading(false)
      }
    })
  }, [loadData])

  const handleAuthSuccess = (userId: string, email: string) => {
    setUser({ id: userId, email })
    setLoading(true)
    loadData(userId)
  }

  if (!user) return <AuthGate onSuccess={handleAuthSuccess} />
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🩺</div>
          <p className="text-gray-600">Loading your practice data...</p>
        </div>
      </div>
    )
  }

  // Compute intelligence
  const serviceProfit = classifyServices(services)
  const missedCharges = detectMissedCharges(visits, patients, services)
  const clientLTV = calculateClientLTV(patients, visits)
  const compliance = analyzeCompliance(complianceItems, services)
  const revenueLeak = calculateRevenueLeak(missedCharges, serviceProfit, compliance, clientLTV)
  const health = calculatePracticeHealth(serviceProfit, missedCharges, compliance, clientLTV, visits)

  const totalRevenue = services.reduce((s, svc) => s + svc.your_fee * svc.monthly_volume, 0)
  const totalProfit = serviceProfit.reduce((s, sp) => s + sp.monthlyProfit, 0)

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'overview', label: 'Overview', icon: '🏠' },
    { id: 'services', label: 'Service Matrix', icon: '📊' },
    { id: 'missed', label: 'Missed Charges', icon: '🔍' },
    { id: 'clients', label: 'Client Value', icon: '👤' },
    { id: 'compliance', label: 'Compliance', icon: '💉' },
    { id: 'leak', label: 'Revenue Leak', icon: '🚨' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 no-print">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-2xl">🩺</Link>
            <div>
              <div className="font-bold text-gray-900">{practiceName}</div>
              <div className="text-xs text-gray-500">{user.email}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {useSampleData && (
              <span className="bg-amber-100 text-amber-700 text-xs px-3 py-1 rounded-full font-medium">
                📊 Sample Data — Add real data below
              </span>
            )}
            <button
              onClick={() => window.print()}
              className="text-sm text-gray-600 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50"
            >
              Print Report
            </button>
            <button
              onClick={() => supabase.auth.signOut().then(() => setUser(null))}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Practice Score Banner */}
      <div className="bg-gradient-to-r from-emerald-700 to-emerald-600 text-white px-6 py-6 no-print">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-5xl font-bold">{health.grade}</div>
              <div className="text-xs text-emerald-200 mt-1">Practice Health</div>
            </div>
            <div>
              <div className="text-xl font-bold">{health.score}/100</div>
              <div className="text-sm text-emerald-200">Overall Score</div>
            </div>
            <div className="h-10 w-px bg-emerald-500 hidden md:block" />
            <div>
              <div className="text-xl font-bold">${totalRevenue.toLocaleString()}/mo</div>
              <div className="text-sm text-emerald-200">Est. Monthly Revenue</div>
            </div>
            <div>
              <div className="text-xl font-bold">${totalProfit.toLocaleString()}/mo</div>
              <div className="text-sm text-emerald-200">Est. Monthly Profit</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-amber-300">
              ${Math.round(revenueLeak.totalAnnualLeak).toLocaleString()}/yr
            </div>
            <div className="text-sm text-emerald-200">Estimated Revenue Leak</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 no-print">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <span className="text-sm text-gray-500 mr-2">Add data:</span>
          <button onClick={() => setShowAddService(true)} className="text-sm bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-lg hover:bg-emerald-100">
            + Service
          </button>
          {practiceId && (
            <>
              <button onClick={() => setShowAddPatient(true)} className="text-sm bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-100">
                + Patient
              </button>
              <button onClick={() => setShowAddVisit(true)} className="text-sm bg-purple-50 text-purple-700 border border-purple-200 px-3 py-1.5 rounded-lg hover:bg-purple-100">
                + Visit
              </button>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 px-6 no-print">
        <div className="max-w-7xl mx-auto flex gap-1 overflow-x-auto">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                tab === t.id
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <span>{t.icon}</span>
              <span>{t.label}</span>
              {t.id === 'missed' && missedCharges.length > 0 && (
                <span className="bg-red-100 text-red-700 text-xs px-1.5 py-0.5 rounded-full">{missedCharges.length}</span>
              )}
              {t.id === 'compliance' && (compliance.overdue + compliance.never) > 0 && (
                <span className="bg-amber-100 text-amber-700 text-xs px-1.5 py-0.5 rounded-full">{compliance.overdue + compliance.never}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {tab === 'overview' && (
          <PracticeScore health={health} serviceProfit={serviceProfit} missedCharges={missedCharges} compliance={compliance} clientLTV={clientLTV} />
        )}
        {tab === 'services' && <ServiceMatrix items={serviceProfit} />}
        {tab === 'missed' && <MissedCharges charges={missedCharges} />}
        {tab === 'clients' && <ClientValue items={clientLTV} />}
        {tab === 'compliance' && <CompliancePanel report={compliance} patients={patients} />}
        {tab === 'leak' && <RevenueLeak leak={revenueLeak} />}
      </main>

      {/* Modals */}
      {showAddService && practiceId && (
        <AddServiceModal
          practiceId={practiceId}
          onClose={() => setShowAddService(false)}
          onSaved={() => { setShowAddService(false); loadData(user.id) }}
        />
      )}
      {showAddPatient && practiceId && (
        <AddPatientModal
          practiceId={practiceId}
          onClose={() => setShowAddPatient(false)}
          onSaved={() => { setShowAddPatient(false); loadData(user.id) }}
        />
      )}
      {showAddVisit && practiceId && (
        <AddVisitModal
          practiceId={practiceId}
          patients={patients}
          services={services}
          onClose={() => setShowAddVisit(false)}
          onSaved={() => { setShowAddVisit(false); loadData(user.id) }}
        />
      )}
    </div>
  )
}
