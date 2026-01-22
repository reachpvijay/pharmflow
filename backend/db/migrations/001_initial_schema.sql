-- ====================================
-- PharmFlow Database Schema
-- PostgreSQL 14+
-- ====================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ====================================
-- Users Table
-- ====================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role VARCHAR(50) DEFAULT 'pharmacist' CHECK (role IN ('pharmacist', 'admin', 'student')),
  pharmacy_name VARCHAR(255),
  license_number VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP,
  is_active BOOLEAN DEFAULT true
);

-- Index for faster email lookup
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);

-- ====================================
-- Patients Table
-- ====================================
CREATE TABLE patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  date_of_birth DATE NOT NULL,
  health_card_number VARCHAR(50) UNIQUE,
  phone VARCHAR(20),
  email VARCHAR(255),
  allergies TEXT[],
  chronic_conditions TEXT[],
  current_medications TEXT[],
  notes TEXT,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_visit TIMESTAMP
);

-- Indexes for faster searches
CREATE INDEX idx_patients_name ON patients(last_name, first_name);
CREATE INDEX idx_patients_health_card ON patients(health_card_number);
CREATE INDEX idx_patients_created_by ON patients(created_by);
CREATE INDEX idx_patients_last_visit ON patients(last_visit DESC);

-- Full-text search index
CREATE INDEX idx_patients_search ON patients USING gin(
  to_tsvector('english', 
    coalesce(first_name, '') || ' ' || 
    coalesce(last_name, '') || ' ' || 
    coalesce(email, '') || ' ' ||
    coalesce(phone, '')
  )
);

-- ====================================
-- Assessments Table
-- ====================================
CREATE TABLE assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  pharmacist_id UUID REFERENCES users(id) ON DELETE SET NULL,
  assessment_type VARCHAR(100) NOT NULL,
  chief_complaint TEXT,
  responses JSONB NOT NULL,
  red_flags TEXT[],
  recommendations TEXT[],
  follow_up_required BOOLEAN DEFAULT false,
  follow_up_date DATE,
  follow_up_notes TEXT,
  assessment_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for faster queries
CREATE INDEX idx_assessments_patient ON assessments(patient_id);
CREATE INDEX idx_assessments_pharmacist ON assessments(pharmacist_id);
CREATE INDEX idx_assessments_type ON assessments(assessment_type);
CREATE INDEX idx_assessments_follow_up ON assessments(follow_up_required, follow_up_date) WHERE follow_up_required = true;
CREATE INDEX idx_assessments_created ON assessments(created_at DESC);

-- JSONB index for querying responses
CREATE INDEX idx_assessments_responses ON assessments USING gin(responses);

-- ====================================
-- Audit Logs Table
-- ====================================
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50),
  entity_id UUID,
  details JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for audit queries
CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);

-- ====================================
-- Triggers for updated_at
-- ====================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = CURRENT_TIMESTAMP;
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON patients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assessments_updated_at BEFORE UPDATE ON assessments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ====================================
-- Views for Common Queries
-- ====================================

-- Patient Summary View
CREATE VIEW patient_summary AS
SELECT 
  p.id,
  p.first_name,
  p.last_name,
  p.date_of_birth,
  p.health_card_number,
  p.phone,
  p.email,
  p.last_visit,
  p.created_at,
  COUNT(a.id) as assessment_count,
  MAX(a.created_at) as last_assessment_date,
  SUM(CASE WHEN a.follow_up_required = true THEN 1 ELSE 0 END) as pending_followups,
  u.first_name || ' ' || u.last_name as created_by_name
FROM patients p
LEFT JOIN assessments a ON p.id = a.patient_id
LEFT JOIN users u ON p.created_by = u.id
GROUP BY p.id, u.first_name, u.last_name;

-- Recent Assessments View
CREATE VIEW recent_assessments AS
SELECT 
  a.id,
  a.assessment_type,
  a.created_at,
  a.follow_up_required,
  a.follow_up_date,
  p.first_name || ' ' || p.last_name as patient_name,
  p.id as patient_id,
  u.first_name || ' ' || u.last_name as pharmacist_name
FROM assessments a
JOIN patients p ON a.patient_id = p.id
LEFT JOIN users u ON a.pharmacist_id = u.id
ORDER BY a.created_at DESC;

-- ====================================
-- Comments
-- ====================================

COMMENT ON TABLE users IS 'Pharmacists and administrators who use the system';
COMMENT ON TABLE patients IS 'Patient demographics and medical history';
COMMENT ON TABLE assessments IS 'Clinical assessments with responses and recommendations';
COMMENT ON TABLE audit_logs IS 'Audit trail for compliance and security';

COMMENT ON COLUMN patients.allergies IS 'Array of known allergies';
COMMENT ON COLUMN patients.chronic_conditions IS 'Array of chronic medical conditions';
COMMENT ON COLUMN patients.current_medications IS 'Array of current medications';
COMMENT ON COLUMN assessments.responses IS 'JSONB object containing all question-answer pairs';
COMMENT ON COLUMN assessments.red_flags IS 'Array of red flag warnings identified';
COMMENT ON COLUMN assessments.recommendations IS 'Array of treatment recommendations';
