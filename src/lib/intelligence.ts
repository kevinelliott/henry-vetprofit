// VetProfit Intelligence Engine

export interface Service {
  id: string
  practice_id: string
  name: string
  category: string
  your_fee: number
  avg_cost: number
  benchmark_low: number
  benchmark_mid: number
  benchmark_high: number
  monthly_volume: number
  expected_companions: string[]
}

export interface Patient {
  id: string
  practice_id: string
  name: string
  species: string
  breed: string
  age_years: number
  weight_lbs: number
  owner_name: string
  owner_email: string
  owner_phone: string
  last_visit: string | null
  wellness_plan: string
  notes: string
}

export interface Visit {
  id: string
  practice_id: string
  patient_id: string
  visit_date: string
  visit_type: string
  charges: ChargeItem[]
  total_revenue: number
  total_cost: number
  notes: string
}

export interface ChargeItem {
  service_id: string
  service_name: string
  fee: number
  cost: number
}

export interface ComplianceItem {
  id: string
  practice_id: string
  patient_id: string
  item_type: string
  item_name: string
  last_completed: string | null
  next_due: string | null
  status: string
}

// ===== 1. Service Profitability Matrix (BCG) =====
export type MatrixClass = 'Star' | 'Workhorse' | 'Puzzle' | 'Dog'

export interface ServiceProfit {
  service: Service
  margin: number
  marginPct: number
  monthlyProfit: number
  annualRevenue: number
  annualProfit: number
  classification: MatrixClass
  pricingStatus: 'underpriced' | 'competitive' | 'premium'
  pricingGap: number
}

export function classifyServices(services: Service[]): ServiceProfit[] {
  if (services.length === 0) return []

  const avgMarginPct = services.reduce((sum, s) => {
    const margin = s.your_fee > 0 ? ((s.your_fee - s.avg_cost) / s.your_fee) * 100 : 0
    return sum + margin
  }, 0) / services.length

  const avgVolume = services.reduce((sum, s) => sum + s.monthly_volume, 0) / services.length

  return services.map(s => {
    const margin = s.your_fee - s.avg_cost
    const marginPct = s.your_fee > 0 ? (margin / s.your_fee) * 100 : 0
    const monthlyProfit = margin * s.monthly_volume
    const annualRevenue = s.your_fee * s.monthly_volume * 12
    const annualProfit = monthlyProfit * 12

    let classification: MatrixClass
    const highMargin = marginPct >= avgMarginPct
    const highVolume = s.monthly_volume >= avgVolume

    if (highMargin && highVolume) classification = 'Star'
    else if (highMargin && !highVolume) classification = 'Puzzle'
    else if (!highMargin && highVolume) classification = 'Workhorse'
    else classification = 'Dog'

    let pricingStatus: 'underpriced' | 'competitive' | 'premium' = 'competitive'
    let pricingGap = 0
    if (s.benchmark_mid > 0) {
      const ratio = s.your_fee / s.benchmark_mid
      if (ratio < 0.85) {
        pricingStatus = 'underpriced'
        pricingGap = (s.benchmark_mid - s.your_fee) * s.monthly_volume * 12
      } else if (ratio > 1.15) {
        pricingStatus = 'premium'
        pricingGap = 0
      }
    }

    return { service: s, margin, marginPct, monthlyProfit, annualRevenue, annualProfit, classification, pricingStatus, pricingGap }
  })
}

// ===== 2. Missed Charge Detection =====
export interface MissedCharge {
  visitId: string
  visitDate: string
  patientName: string
  visitType: string
  missing: string[]
  estimatedLoss: number
}

const VISIT_TYPE_EXPECTED: Record<string, string[]> = {
  'Wellness': ['Comprehensive Exam', 'Vaccinations', 'Heartworm Test', 'Fecal Test', 'Flea/Tick Prevention'],
  'Dental': ['Dental Exam', 'Dental Radiographs', 'Dental Cleaning', 'Anesthesia', 'Pre-Anesthetic Bloodwork'],
  'Surgery': ['Pre-Surgical Exam', 'Pre-Anesthetic Bloodwork', 'Anesthesia', 'IV Catheter/Fluids', 'Pain Management', 'E-Collar'],
  'Emergency': ['Emergency Exam', 'Triage Fee', 'IV Catheter/Fluids', 'Diagnostic Imaging'],
  'Sick': ['Sick Exam', 'Diagnostic Tests'],
  'Follow-up': ['Recheck Exam'],
}

export function detectMissedCharges(visits: Visit[], patients: Patient[], services: Service[]): MissedCharge[] {
  const serviceByName = new Map(services.map(s => [s.name.toLowerCase(), s]))
  const patientMap = new Map(patients.map(p => [p.id, p]))

  return visits.map(v => {
    const expected = VISIT_TYPE_EXPECTED[v.visit_type] || []
    const chargedNames = new Set(v.charges.map(c => c.service_name.toLowerCase()))
    const missing = expected.filter(e => !chargedNames.has(e.toLowerCase()))

    const estimatedLoss = missing.reduce((sum, name) => {
      const svc = serviceByName.get(name.toLowerCase())
      return sum + (svc ? svc.your_fee : 35) // default $35 for unknown services
    }, 0)

    const patient = patientMap.get(v.patient_id)

    return {
      visitId: v.id,
      visitDate: v.visit_date,
      patientName: patient?.name || 'Unknown',
      visitType: v.visit_type,
      missing,
      estimatedLoss,
    }
  }).filter(m => m.missing.length > 0)
}

// ===== 3. Client Lifetime Value =====
export interface ClientLTV {
  patient: Patient
  totalVisits: number
  totalRevenue: number
  avgRevenuePerVisit: number
  daysSinceLastVisit: number
  visitsPerYear: number
  estimatedAnnualValue: number
  grade: string
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
}

export function calculateClientLTV(patients: Patient[], visits: Visit[]): ClientLTV[] {
  const visitsByPatient = new Map<string, Visit[]>()
  visits.forEach(v => {
    const arr = visitsByPatient.get(v.patient_id) || []
    arr.push(v)
    visitsByPatient.set(v.patient_id, arr)
  })

  const now = new Date()

  return patients.map(p => {
    const pVisits = visitsByPatient.get(p.id) || []
    const totalVisits = pVisits.length
    const totalRevenue = pVisits.reduce((sum, v) => sum + v.total_revenue, 0)
    const avgRevenuePerVisit = totalVisits > 0 ? totalRevenue / totalVisits : 0

    const lastVisit = p.last_visit ? new Date(p.last_visit) : null
    const daysSinceLastVisit = lastVisit ? Math.floor((now.getTime() - lastVisit.getTime()) / (1000 * 60 * 60 * 24)) : 999

    // Estimate visits per year based on history
    const firstVisit = pVisits.length > 0 ? new Date(pVisits[pVisits.length - 1].visit_date) : now
    const daySpan = Math.max(1, (now.getTime() - firstVisit.getTime()) / (1000 * 60 * 60 * 24))
    const visitsPerYear = totalVisits > 0 ? (totalVisits / daySpan) * 365 : 0
    const estimatedAnnualValue = avgRevenuePerVisit * visitsPerYear

    // Grade A-F
    let score = 0
    if (visitsPerYear >= 3) score += 30
    else if (visitsPerYear >= 2) score += 20
    else if (visitsPerYear >= 1) score += 10

    if (avgRevenuePerVisit >= 300) score += 30
    else if (avgRevenuePerVisit >= 150) score += 20
    else if (avgRevenuePerVisit >= 75) score += 10

    if (daysSinceLastVisit <= 90) score += 20
    else if (daysSinceLastVisit <= 180) score += 10

    if (p.wellness_plan !== 'none') score += 20

    const grade = score >= 80 ? 'A' : score >= 60 ? 'B' : score >= 40 ? 'C' : score >= 20 ? 'D' : 'F'

    let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low'
    if (daysSinceLastVisit > 365) riskLevel = 'critical'
    else if (daysSinceLastVisit > 270) riskLevel = 'high'
    else if (daysSinceLastVisit > 180) riskLevel = 'medium'

    return { patient: p, totalVisits, totalRevenue, avgRevenuePerVisit, daysSinceLastVisit, visitsPerYear, estimatedAnnualValue, grade, riskLevel }
  })
}

// ===== 4. Compliance Tracker =====
export interface ComplianceReport {
  totalItems: number
  current: number
  dueSoon: number
  overdue: number
  never: number
  complianceRate: number
  overdueRevenue: number
  items: ComplianceItem[]
}

export function analyzeCompliance(items: ComplianceItem[], services: Service[]): ComplianceReport {
  const now = new Date()
  const serviceByName = new Map(services.map(s => [s.name.toLowerCase(), s]))

  const updated = items.map(item => {
    let status = item.status
    if (item.next_due) {
      const due = new Date(item.next_due)
      const daysUntil = Math.floor((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      if (daysUntil < 0) status = 'overdue'
      else if (daysUntil <= 30) status = 'due_soon'
      else status = 'current'
    } else if (!item.last_completed) {
      status = 'never'
    }
    return { ...item, status }
  })

  const current = updated.filter(i => i.status === 'current').length
  const dueSoon = updated.filter(i => i.status === 'due_soon').length
  const overdue = updated.filter(i => i.status === 'overdue').length
  const never = updated.filter(i => i.status === 'never').length

  const overdueRevenue = updated
    .filter(i => i.status === 'overdue' || i.status === 'never')
    .reduce((sum, i) => {
      const svc = serviceByName.get(i.item_name.toLowerCase())
      return sum + (svc ? svc.your_fee : 45)
    }, 0)

  return {
    totalItems: updated.length,
    current,
    dueSoon,
    overdue,
    never,
    complianceRate: updated.length > 0 ? (current / updated.length) * 100 : 0,
    overdueRevenue,
    items: updated,
  }
}

// ===== 5. Revenue Leak Calculator =====
export interface RevenueLeak {
  missedChargesAnnual: number
  underpricedServicesAnnual: number
  overdueComplianceRevenue: number
  lapsedClientRevenue: number
  totalAnnualLeak: number
}

export function calculateRevenueLeak(
  missedCharges: MissedCharge[],
  serviceProfit: ServiceProfit[],
  compliance: ComplianceReport,
  clientLTV: ClientLTV[]
): RevenueLeak {
  // Annualize missed charges (extrapolate from sample)
  const missedChargesAnnual = missedCharges.reduce((sum, m) => sum + m.estimatedLoss, 0) * 4 // rough quarterly extrapolation

  // Underpriced services annual gap
  const underpricedServicesAnnual = serviceProfit
    .filter(s => s.pricingStatus === 'underpriced')
    .reduce((sum, s) => sum + s.pricingGap, 0)

  // Overdue compliance revenue
  const overdueComplianceRevenue = compliance.overdueRevenue

  // Lapsed client revenue at risk
  const lapsedClientRevenue = clientLTV
    .filter(c => c.riskLevel === 'high' || c.riskLevel === 'critical')
    .reduce((sum, c) => sum + c.estimatedAnnualValue, 0)

  return {
    missedChargesAnnual,
    underpricedServicesAnnual,
    overdueComplianceRevenue,
    lapsedClientRevenue,
    totalAnnualLeak: missedChargesAnnual + underpricedServicesAnnual + overdueComplianceRevenue + lapsedClientRevenue,
  }
}

// ===== 6. Practice Health Score =====
export interface PracticeHealth {
  score: number
  grade: string
  factors: { name: string; score: number; max: number; detail: string }[]
}

export function calculatePracticeHealth(
  serviceProfit: ServiceProfit[],
  missedCharges: MissedCharge[],
  compliance: ComplianceReport,
  clientLTV: ClientLTV[],
  visits: Visit[]
): PracticeHealth {
  const factors: { name: string; score: number; max: number; detail: string }[] = []

  // 1. Average margin health (0-20)
  const avgMargin = serviceProfit.length > 0
    ? serviceProfit.reduce((s, sp) => s + sp.marginPct, 0) / serviceProfit.length
    : 0
  const marginScore = Math.min(20, Math.round(avgMargin / 3))
  factors.push({ name: 'Service Margins', score: marginScore, max: 20, detail: `${avgMargin.toFixed(1)}% avg margin` })

  // 2. Missed charge rate (0-20)
  const missedRate = visits.length > 0 ? (missedCharges.length / visits.length) * 100 : 0
  const missedScore = Math.max(0, 20 - Math.round(missedRate / 2))
  factors.push({ name: 'Charge Capture', score: missedScore, max: 20, detail: `${missedRate.toFixed(0)}% visits with missed charges` })

  // 3. Compliance rate (0-20)
  const compScore = Math.round(compliance.complianceRate / 5)
  factors.push({ name: 'Patient Compliance', score: compScore, max: 20, detail: `${compliance.complianceRate.toFixed(0)}% current` })

  // 4. Client retention (0-20)
  const atRisk = clientLTV.filter(c => c.riskLevel === 'high' || c.riskLevel === 'critical').length
  const retentionPct = clientLTV.length > 0 ? ((clientLTV.length - atRisk) / clientLTV.length) * 100 : 100
  const retScore = Math.round(retentionPct / 5)
  factors.push({ name: 'Client Retention', score: retScore, max: 20, detail: `${retentionPct.toFixed(0)}% active clients` })

  // 5. Pricing optimization (0-20)
  const underpriced = serviceProfit.filter(s => s.pricingStatus === 'underpriced').length
  const pricingPct = serviceProfit.length > 0 ? ((serviceProfit.length - underpriced) / serviceProfit.length) * 100 : 100
  const priceScore = Math.round(pricingPct / 5)
  factors.push({ name: 'Pricing Health', score: priceScore, max: 20, detail: `${underpriced} underpriced services` })

  const totalScore = factors.reduce((s, f) => s + f.score, 0)
  const grade = totalScore >= 80 ? 'A' : totalScore >= 60 ? 'B' : totalScore >= 40 ? 'C' : totalScore >= 20 ? 'D' : 'F'

  return { score: totalScore, grade, factors }
}

// ===== Sample Data =====
export function generateSampleData() {
  const practiceId = 'sample'

  const services: Service[] = [
    { id: 's1', practice_id: practiceId, name: 'Comprehensive Exam', category: 'Exam', your_fee: 55, avg_cost: 12, benchmark_low: 45, benchmark_mid: 65, benchmark_high: 85, monthly_volume: 120, expected_companions: [] },
    { id: 's2', practice_id: practiceId, name: 'Sick Exam', category: 'Exam', your_fee: 65, avg_cost: 15, benchmark_low: 55, benchmark_mid: 75, benchmark_high: 95, monthly_volume: 80, expected_companions: [] },
    { id: 's3', practice_id: practiceId, name: 'Vaccinations', category: 'Vaccination', your_fee: 28, avg_cost: 8, benchmark_low: 25, benchmark_mid: 35, benchmark_high: 48, monthly_volume: 90, expected_companions: [] },
    { id: 's4', practice_id: practiceId, name: 'Heartworm Test', category: 'Lab', your_fee: 35, avg_cost: 12, benchmark_low: 35, benchmark_mid: 50, benchmark_high: 65, monthly_volume: 40, expected_companions: [] },
    { id: 's5', practice_id: practiceId, name: 'Fecal Test', category: 'Lab', your_fee: 30, avg_cost: 8, benchmark_low: 25, benchmark_mid: 40, benchmark_high: 55, monthly_volume: 45, expected_companions: [] },
    { id: 's6', practice_id: practiceId, name: 'Dental Cleaning', category: 'Dental', your_fee: 320, avg_cost: 95, benchmark_low: 300, benchmark_mid: 450, benchmark_high: 600, monthly_volume: 15, expected_companions: ['Dental Radiographs', 'Pre-Anesthetic Bloodwork', 'Anesthesia'] },
    { id: 's7', practice_id: practiceId, name: 'Dental Radiographs', category: 'Dental', your_fee: 120, avg_cost: 25, benchmark_low: 120, benchmark_mid: 180, benchmark_high: 250, monthly_volume: 12, expected_companions: [] },
    { id: 's8', practice_id: practiceId, name: 'Spay (Dog)', category: 'Surgery', your_fee: 350, avg_cost: 110, benchmark_low: 300, benchmark_mid: 450, benchmark_high: 650, monthly_volume: 8, expected_companions: ['Pre-Anesthetic Bloodwork', 'Pain Management'] },
    { id: 's9', practice_id: practiceId, name: 'Neuter (Dog)', category: 'Surgery', your_fee: 280, avg_cost: 85, benchmark_low: 250, benchmark_mid: 375, benchmark_high: 500, monthly_volume: 10, expected_companions: ['Pre-Anesthetic Bloodwork', 'Pain Management'] },
    { id: 's10', practice_id: practiceId, name: 'X-Ray (2 views)', category: 'Imaging', your_fee: 180, avg_cost: 35, benchmark_low: 150, benchmark_mid: 225, benchmark_high: 325, monthly_volume: 25, expected_companions: [] },
    { id: 's11', practice_id: practiceId, name: 'Ultrasound', category: 'Imaging', your_fee: 280, avg_cost: 55, benchmark_low: 250, benchmark_mid: 375, benchmark_high: 500, monthly_volume: 8, expected_companions: [] },
    { id: 's12', practice_id: practiceId, name: 'Pre-Anesthetic Bloodwork', category: 'Lab', your_fee: 85, avg_cost: 22, benchmark_low: 80, benchmark_mid: 120, benchmark_high: 165, monthly_volume: 25, expected_companions: [] },
    { id: 's13', practice_id: practiceId, name: 'Anesthesia', category: 'Surgery', your_fee: 150, avg_cost: 45, benchmark_low: 120, benchmark_mid: 200, benchmark_high: 300, monthly_volume: 20, expected_companions: [] },
    { id: 's14', practice_id: practiceId, name: 'Pain Management', category: 'Wellness', your_fee: 45, avg_cost: 12, benchmark_low: 35, benchmark_mid: 55, benchmark_high: 75, monthly_volume: 35, expected_companions: [] },
    { id: 's15', practice_id: practiceId, name: 'Flea/Tick Prevention', category: 'Wellness', your_fee: 22, avg_cost: 10, benchmark_low: 18, benchmark_mid: 28, benchmark_high: 40, monthly_volume: 60, expected_companions: [] },
    { id: 's16', practice_id: practiceId, name: 'Microchip', category: 'Wellness', your_fee: 45, avg_cost: 15, benchmark_low: 35, benchmark_mid: 55, benchmark_high: 75, monthly_volume: 12, expected_companions: [] },
    { id: 's17', practice_id: practiceId, name: 'Nail Trim', category: 'Wellness', your_fee: 18, avg_cost: 3, benchmark_low: 15, benchmark_mid: 22, benchmark_high: 30, monthly_volume: 50, expected_companions: [] },
    { id: 's18', practice_id: practiceId, name: 'Emergency Exam', category: 'Emergency', your_fee: 125, avg_cost: 30, benchmark_low: 100, benchmark_mid: 150, benchmark_high: 225, monthly_volume: 10, expected_companions: ['Triage Fee', 'IV Catheter/Fluids'] },
    { id: 's19', practice_id: practiceId, name: 'IV Catheter/Fluids', category: 'Emergency', your_fee: 95, avg_cost: 25, benchmark_low: 75, benchmark_mid: 125, benchmark_high: 175, monthly_volume: 15, expected_companions: [] },
    { id: 's20', practice_id: practiceId, name: 'Ear Cytology', category: 'Lab', your_fee: 38, avg_cost: 8, benchmark_low: 30, benchmark_mid: 48, benchmark_high: 65, monthly_volume: 30, expected_companions: [] },
  ]

  const patients: Patient[] = [
    { id: 'p1', practice_id: practiceId, name: 'Bella', species: 'Canine', breed: 'Golden Retriever', age_years: 4, weight_lbs: 65, owner_name: 'Sarah Johnson', owner_email: 'sarah@email.com', owner_phone: '555-0101', last_visit: '2026-02-20', wellness_plan: 'premium', notes: '' },
    { id: 'p2', practice_id: practiceId, name: 'Max', species: 'Canine', breed: 'German Shepherd', age_years: 7, weight_lbs: 85, owner_name: 'Mike Chen', owner_email: 'mike@email.com', owner_phone: '555-0102', last_visit: '2026-01-15', wellness_plan: 'basic', notes: '' },
    { id: 'p3', practice_id: practiceId, name: 'Luna', species: 'Feline', breed: 'Siamese', age_years: 3, weight_lbs: 9, owner_name: 'Emily Davis', owner_email: 'emily@email.com', owner_phone: '555-0103', last_visit: '2025-11-10', wellness_plan: 'none', notes: '' },
    { id: 'p4', practice_id: practiceId, name: 'Charlie', species: 'Canine', breed: 'Labrador', age_years: 9, weight_lbs: 75, owner_name: 'James Wilson', owner_email: 'james@email.com', owner_phone: '555-0104', last_visit: '2026-02-28', wellness_plan: 'premium', notes: 'Arthritis management' },
    { id: 'p5', practice_id: practiceId, name: 'Milo', species: 'Feline', breed: 'Maine Coon', age_years: 5, weight_lbs: 18, owner_name: 'Lisa Park', owner_email: 'lisa@email.com', owner_phone: '555-0105', last_visit: '2025-08-22', wellness_plan: 'none', notes: '' },
    { id: 'p6', practice_id: practiceId, name: 'Daisy', species: 'Canine', breed: 'Beagle', age_years: 2, weight_lbs: 28, owner_name: 'Tom Martinez', owner_email: 'tom@email.com', owner_phone: '555-0106', last_visit: '2026-03-01', wellness_plan: 'basic', notes: '' },
    { id: 'p7', practice_id: practiceId, name: 'Oliver', species: 'Feline', breed: 'Tabby', age_years: 11, weight_lbs: 12, owner_name: 'Karen Brown', owner_email: 'karen@email.com', owner_phone: '555-0107', last_visit: '2025-06-15', wellness_plan: 'none', notes: 'Senior cat, needs bloodwork' },
    { id: 'p8', practice_id: practiceId, name: 'Rocky', species: 'Canine', breed: 'Bulldog', age_years: 6, weight_lbs: 50, owner_name: 'David Lee', owner_email: 'david@email.com', owner_phone: '555-0108', last_visit: '2026-02-10', wellness_plan: 'premium', notes: 'Skin allergies' },
    { id: 'p9', practice_id: practiceId, name: 'Coco', species: 'Canine', breed: 'Poodle', age_years: 8, weight_lbs: 55, owner_name: 'Amanda White', owner_email: 'amanda@email.com', owner_phone: '555-0109', last_visit: '2025-12-05', wellness_plan: 'basic', notes: '' },
    { id: 'p10', practice_id: practiceId, name: 'Simba', species: 'Feline', breed: 'Persian', age_years: 4, weight_lbs: 10, owner_name: 'Rachel Green', owner_email: 'rachel@email.com', owner_phone: '555-0110', last_visit: '2026-01-20', wellness_plan: 'none', notes: '' },
    { id: 'p11', practice_id: practiceId, name: 'Buddy', species: 'Canine', breed: 'Mixed', age_years: 3, weight_lbs: 40, owner_name: 'Chris Taylor', owner_email: 'chris@email.com', owner_phone: '555-0111', last_visit: '2026-02-25', wellness_plan: 'basic', notes: '' },
    { id: 'p12', practice_id: practiceId, name: 'Whiskers', species: 'Feline', breed: 'Russian Blue', age_years: 6, weight_lbs: 11, owner_name: 'Sophie Miller', owner_email: 'sophie@email.com', owner_phone: '555-0112', last_visit: '2025-09-30', wellness_plan: 'none', notes: '' },
  ]

  const visits: Visit[] = [
    { id: 'v1', practice_id: practiceId, patient_id: 'p1', visit_date: '2026-02-20', visit_type: 'Wellness', charges: [{ service_id: 's1', service_name: 'Comprehensive Exam', fee: 55, cost: 12 }, { service_id: 's3', service_name: 'Vaccinations', fee: 28, cost: 8 }, { service_id: 's15', service_name: 'Flea/Tick Prevention', fee: 22, cost: 10 }], total_revenue: 105, total_cost: 30, notes: '' },
    { id: 'v2', practice_id: practiceId, patient_id: 'p2', visit_date: '2026-01-15', visit_type: 'Sick', charges: [{ service_id: 's2', service_name: 'Sick Exam', fee: 65, cost: 15 }, { service_id: 's20', service_name: 'Ear Cytology', fee: 38, cost: 8 }], total_revenue: 103, total_cost: 23, notes: 'Ear infection' },
    { id: 'v3', practice_id: practiceId, patient_id: 'p4', visit_date: '2026-02-28', visit_type: 'Wellness', charges: [{ service_id: 's1', service_name: 'Comprehensive Exam', fee: 55, cost: 12 }, { service_id: 's3', service_name: 'Vaccinations', fee: 28, cost: 8 }, { service_id: 's14', service_name: 'Pain Management', fee: 45, cost: 12 }], total_revenue: 128, total_cost: 32, notes: '' },
    { id: 'v4', practice_id: practiceId, patient_id: 'p6', visit_date: '2026-03-01', visit_type: 'Dental', charges: [{ service_id: 's6', service_name: 'Dental Cleaning', fee: 320, cost: 95 }, { service_id: 's13', service_name: 'Anesthesia', fee: 150, cost: 45 }], total_revenue: 470, total_cost: 140, notes: 'Missing dental radiographs and pre-anesthetic bloodwork charges' },
    { id: 'v5', practice_id: practiceId, patient_id: 'p8', visit_date: '2026-02-10', visit_type: 'Sick', charges: [{ service_id: 's2', service_name: 'Sick Exam', fee: 65, cost: 15 }, { service_id: 's20', service_name: 'Ear Cytology', fee: 38, cost: 8 }, { service_id: 's10', service_name: 'X-Ray (2 views)', fee: 180, cost: 35 }], total_revenue: 283, total_cost: 58, notes: 'Skin allergy workup' },
    { id: 'v6', practice_id: practiceId, patient_id: 'p1', visit_date: '2025-11-15', visit_type: 'Surgery', charges: [{ service_id: 's8', service_name: 'Spay (Dog)', fee: 350, cost: 110 }, { service_id: 's13', service_name: 'Anesthesia', fee: 150, cost: 45 }], total_revenue: 500, total_cost: 155, notes: 'Missing pre-anesthetic bloodwork and pain management' },
    { id: 'v7', practice_id: practiceId, patient_id: 'p11', visit_date: '2026-02-25', visit_type: 'Wellness', charges: [{ service_id: 's1', service_name: 'Comprehensive Exam', fee: 55, cost: 12 }, { service_id: 's3', service_name: 'Vaccinations', fee: 28, cost: 8 }, { service_id: 's4', service_name: 'Heartworm Test', fee: 35, cost: 12 }, { service_id: 's5', service_name: 'Fecal Test', fee: 30, cost: 8 }, { service_id: 's15', service_name: 'Flea/Tick Prevention', fee: 22, cost: 10 }], total_revenue: 170, total_cost: 50, notes: 'Complete wellness visit' },
    { id: 'v8', practice_id: practiceId, patient_id: 'p3', visit_date: '2025-11-10', visit_type: 'Wellness', charges: [{ service_id: 's1', service_name: 'Comprehensive Exam', fee: 55, cost: 12 }], total_revenue: 55, total_cost: 12, notes: 'Missing vaccinations and fecal test' },
    { id: 'v9', practice_id: practiceId, patient_id: 'p9', visit_date: '2025-12-05', visit_type: 'Emergency', charges: [{ service_id: 's18', service_name: 'Emergency Exam', fee: 125, cost: 30 }, { service_id: 's10', service_name: 'X-Ray (2 views)', fee: 180, cost: 35 }], total_revenue: 305, total_cost: 65, notes: 'Limping — missing IV/fluids and triage' },
    { id: 'v10', practice_id: practiceId, patient_id: 'p10', visit_date: '2026-01-20', visit_type: 'Wellness', charges: [{ service_id: 's1', service_name: 'Comprehensive Exam', fee: 55, cost: 12 }, { service_id: 's3', service_name: 'Vaccinations', fee: 28, cost: 8 }, { service_id: 's17', service_name: 'Nail Trim', fee: 18, cost: 3 }], total_revenue: 101, total_cost: 23, notes: '' },
  ]

  const complianceItems: ComplianceItem[] = [
    { id: 'c1', practice_id: practiceId, patient_id: 'p1', item_type: 'Vaccination', item_name: 'Rabies', last_completed: '2025-02-20', next_due: '2026-02-20', status: 'overdue' },
    { id: 'c2', practice_id: practiceId, patient_id: 'p1', item_type: 'Vaccination', item_name: 'DHPP', last_completed: '2025-02-20', next_due: '2026-02-20', status: 'overdue' },
    { id: 'c3', practice_id: practiceId, patient_id: 'p1', item_type: 'Test', item_name: 'Heartworm Test', last_completed: '2025-02-20', next_due: '2026-02-20', status: 'overdue' },
    { id: 'c4', practice_id: practiceId, patient_id: 'p2', item_type: 'Vaccination', item_name: 'Rabies', last_completed: '2025-06-15', next_due: '2026-06-15', status: 'current' },
    { id: 'c5', practice_id: practiceId, patient_id: 'p2', item_type: 'Test', item_name: 'Heartworm Test', last_completed: '2025-06-15', next_due: '2026-06-15', status: 'current' },
    { id: 'c6', practice_id: practiceId, patient_id: 'p3', item_type: 'Vaccination', item_name: 'FVRCP', last_completed: '2024-11-10', next_due: '2025-11-10', status: 'overdue' },
    { id: 'c7', practice_id: practiceId, patient_id: 'p3', item_type: 'Vaccination', item_name: 'Rabies', last_completed: null, next_due: null, status: 'never' },
    { id: 'c8', practice_id: practiceId, patient_id: 'p4', item_type: 'Vaccination', item_name: 'Rabies', last_completed: '2025-08-28', next_due: '2026-08-28', status: 'current' },
    { id: 'c9', practice_id: practiceId, patient_id: 'p4', item_type: 'Preventive', item_name: 'Dental Cleaning', last_completed: '2024-02-15', next_due: '2025-02-15', status: 'overdue' },
    { id: 'c10', practice_id: practiceId, patient_id: 'p5', item_type: 'Vaccination', item_name: 'FVRCP', last_completed: '2024-08-22', next_due: '2025-08-22', status: 'overdue' },
    { id: 'c11', practice_id: practiceId, patient_id: 'p5', item_type: 'Test', item_name: 'FeLV/FIV Test', last_completed: null, next_due: null, status: 'never' },
    { id: 'c12', practice_id: practiceId, patient_id: 'p6', item_type: 'Vaccination', item_name: 'DHPP', last_completed: '2026-01-01', next_due: '2027-01-01', status: 'current' },
    { id: 'c13', practice_id: practiceId, patient_id: 'p6', item_type: 'Preventive', item_name: 'Dental Cleaning', last_completed: '2026-03-01', next_due: '2027-03-01', status: 'current' },
    { id: 'c14', practice_id: practiceId, patient_id: 'p7', item_type: 'Vaccination', item_name: 'FVRCP', last_completed: '2024-06-15', next_due: '2025-06-15', status: 'overdue' },
    { id: 'c15', practice_id: practiceId, patient_id: 'p7', item_type: 'Test', item_name: 'Senior Bloodwork', last_completed: null, next_due: null, status: 'never' },
    { id: 'c16', practice_id: practiceId, patient_id: 'p7', item_type: 'Preventive', item_name: 'Dental Cleaning', last_completed: '2023-06-15', next_due: '2024-06-15', status: 'overdue' },
    { id: 'c17', practice_id: practiceId, patient_id: 'p8', item_type: 'Vaccination', item_name: 'Rabies', last_completed: '2025-10-10', next_due: '2026-10-10', status: 'current' },
    { id: 'c18', practice_id: practiceId, patient_id: 'p9', item_type: 'Vaccination', item_name: 'DHPP', last_completed: '2024-12-05', next_due: '2025-12-05', status: 'overdue' },
    { id: 'c19', practice_id: practiceId, patient_id: 'p10', item_type: 'Vaccination', item_name: 'FVRCP', last_completed: '2026-01-20', next_due: '2027-01-20', status: 'current' },
    { id: 'c20', practice_id: practiceId, patient_id: 'p11', item_type: 'Test', item_name: 'Heartworm Test', last_completed: '2026-02-25', next_due: '2027-02-25', status: 'current' },
    { id: 'c21', practice_id: practiceId, patient_id: 'p12', item_type: 'Vaccination', item_name: 'Rabies', last_completed: '2024-09-30', next_due: '2025-09-30', status: 'overdue' },
    { id: 'c22', practice_id: practiceId, patient_id: 'p12', item_type: 'Vaccination', item_name: 'FVRCP', last_completed: '2024-09-30', next_due: '2025-09-30', status: 'overdue' },
  ]

  return { services, patients, visits, complianceItems }
}
