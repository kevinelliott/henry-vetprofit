-- VetProfit Schema

-- Practices (one per auth user)
CREATE TABLE practices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  address TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  veterinarian TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE practices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own practice" ON practices FOR ALL USING (auth.uid() = user_id);

-- Services catalog (fee schedule)
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  practice_id UUID REFERENCES practices(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General', -- Exam, Surgery, Dental, Lab, Imaging, Vaccination, Wellness, Emergency
  your_fee NUMERIC(10,2) NOT NULL DEFAULT 0,
  avg_cost NUMERIC(10,2) NOT NULL DEFAULT 0, -- cost to deliver (supplies, time)
  benchmark_low NUMERIC(10,2) DEFAULT 0,
  benchmark_mid NUMERIC(10,2) DEFAULT 0,
  benchmark_high NUMERIC(10,2) DEFAULT 0,
  monthly_volume INT DEFAULT 0,
  expected_companions TEXT[] DEFAULT '{}', -- services that should accompany this one
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own services" ON services FOR ALL
  USING (practice_id IN (SELECT id FROM practices WHERE user_id = auth.uid()));

-- Patients
CREATE TABLE patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  practice_id UUID REFERENCES practices(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  species TEXT NOT NULL DEFAULT 'Canine', -- Canine, Feline, Avian, Exotic
  breed TEXT DEFAULT '',
  age_years NUMERIC(4,1) DEFAULT 0,
  weight_lbs NUMERIC(6,1) DEFAULT 0,
  owner_name TEXT NOT NULL DEFAULT '',
  owner_email TEXT DEFAULT '',
  owner_phone TEXT DEFAULT '',
  last_visit DATE,
  wellness_plan TEXT DEFAULT 'none', -- none, basic, premium
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own patients" ON patients FOR ALL
  USING (practice_id IN (SELECT id FROM practices WHERE user_id = auth.uid()));

-- Visits (each visit has line items)
CREATE TABLE visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  practice_id UUID REFERENCES practices(id) ON DELETE CASCADE NOT NULL,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  visit_date DATE NOT NULL DEFAULT CURRENT_DATE,
  visit_type TEXT NOT NULL DEFAULT 'Wellness', -- Wellness, Sick, Emergency, Surgery, Dental, Follow-up
  services_rendered UUID[] DEFAULT '{}', -- references to services
  charges JSONB DEFAULT '[]', -- [{service_id, service_name, fee, cost}]
  total_revenue NUMERIC(10,2) DEFAULT 0,
  total_cost NUMERIC(10,2) DEFAULT 0,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE visits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own visits" ON visits FOR ALL
  USING (practice_id IN (SELECT id FROM practices WHERE user_id = auth.uid()));

-- Compliance tracking (vaccinations, tests, dental)
CREATE TABLE compliance_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  practice_id UUID REFERENCES practices(id) ON DELETE CASCADE NOT NULL,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  item_type TEXT NOT NULL, -- Vaccination, Test, Dental, Preventive
  item_name TEXT NOT NULL, -- Rabies, DHPP, Fecal, Heartworm Test, Dental Cleaning, etc.
  last_completed DATE,
  next_due DATE,
  status TEXT DEFAULT 'current', -- current, due_soon, overdue, never
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE compliance_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own compliance" ON compliance_items FOR ALL
  USING (practice_id IN (SELECT id FROM practices WHERE user_id = auth.uid()));
