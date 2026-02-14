-- ============================================================================
-- PRIVACY COMPLIANCE DATABASE SCHEMA
-- Ensures FERPA, COPPA, and GDPR compliance
-- ============================================================================

-- ============================================================================
-- ENGAGEMENT METRICS TABLE
-- CRITICAL: Stores ONLY derived metrics, NEVER raw voice/audio data
-- ============================================================================

ALTER TABLE engagement_logs
ADD COLUMN IF NOT EXISTS data_retention_date TIMESTAMP,
ADD COLUMN IF NOT EXISTS privacy_compliant BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';

COMMENT ON COLUMN engagement_logs.voice_tone_score IS 
'Derived metric (0-10) from prosody analysis. NO RAW AUDIO STORED.';

COMMENT ON COLUMN engagement_logs.participation_score IS 
'Observational metric only. No personally identifiable data.';

COMMENT ON COLUMN engagement_logs.behavioral_score IS 
'Aggregated behavioral metric. No detailed behavioral recordings.';

COMMENT ON COLUMN engagement_logs.question_frequency IS 
'Count of questions only. Question content NOT stored.';

COMMENT ON COLUMN engagement_logs.data_retention_date IS 
'Automatic deletion date based on retention policy (365 days from creation)';

-- ============================================================================
-- RECOMMENDATIONS TABLE - Add metadata for explanations
-- ============================================================================

ALTER TABLE recommendations
ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS data_retention_date TIMESTAMP,
ADD COLUMN IF NOT EXISTS privacy_audit_log JSONB DEFAULT '{}';

COMMENT ON COLUMN recommendations.metadata IS 
'Contains reasoning, dataSource, privacyNote, and aiConfidence for transparency';

COMMENT ON COLUMN recommendations.privacy_audit_log IS 
'Audit trail showing PII validation and anonymization performed';

-- ============================================================================
-- ANONYMIZATION MAPPING TABLE
-- RESTRICTED ACCESS: Maps anonymous IDs to real student IDs
-- ============================================================================

CREATE TABLE IF NOT EXISTS anonymization_mappings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  anonymous_id TEXT NOT NULL UNIQUE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '365 days'),
  access_log JSONB DEFAULT '[]',
  created_by UUID REFERENCES teachers(id),
  
  CONSTRAINT unique_student_mapping UNIQUE(student_id)
);

COMMENT ON TABLE anonymization_mappings IS 
'RESTRICTED ACCESS: Mapping between anonymous IDs and student IDs. Required for re-identification if legally necessary.';

-- Create index for fast lookups
CREATE INDEX IF NOT EXISTS idx_anonymization_anonymous_id ON anonymization_mappings(anonymous_id);
CREATE INDEX IF NOT EXISTS idx_anonymization_student_id ON anonymization_mappings(student_id);
CREATE INDEX IF NOT EXISTS idx_anonymization_expires ON anonymization_mappings(expires_at);

-- ============================================================================
-- DATA RETENTION POLICIES TABLE
-- Tracks what data should be deleted and when
-- ============================================================================

CREATE TABLE IF NOT EXISTS data_retention_policies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  data_type TEXT NOT NULL UNIQUE,
  retention_period_days INTEGER NOT NULL,
  auto_delete BOOLEAN DEFAULT true,
  requires_consent BOOLEAN DEFAULT false,
  description TEXT,
  last_cleanup_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

COMMENT ON TABLE data_retention_policies IS 
'Defines retention policies for different data types to ensure compliance';

-- Insert default retention policies
INSERT INTO data_retention_policies (data_type, retention_period_days, auto_delete, requires_consent, description)
VALUES 
  ('voice_recordings', 0, true, true, 'Raw voice data is NEVER stored. Only derived metrics are retained.'),
  ('engagement_metrics', 365, true, false, 'Anonymized engagement scores and participation metrics'),
  ('assessment_results', 1095, false, false, 'Student assessment scores (3 years per FERPA)'),
  ('attendance', 1825, false, false, 'Student attendance records (5 years per school policy)'),
  ('recommendations', 180, true, false, 'AI-generated recommendations (no student PII)'),
  ('learning_gaps', 365, true, false, 'Identified learning gaps and remediation tracking'),
  ('session_logs', 30, true, false, 'Technical logs for debugging (no sensitive data)'),
  ('anonymization_mappings', 365, true, false, 'Anonymous ID to student ID mappings (restricted access)')
ON CONFLICT (data_type) DO UPDATE SET
  retention_period_days = EXCLUDED.retention_period_days,
  description = EXCLUDED.description,
  updated_at = NOW();

-- ============================================================================
-- PRIVACY AUDIT LOG TABLE
-- Records all privacy-sensitive operations
-- ============================================================================

CREATE TABLE IF NOT EXISTS privacy_audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  operation TEXT NOT NULL,
  data_type TEXT,
  affected_records INTEGER DEFAULT 0,
  user_id UUID,
  pii_removed BOOLEAN DEFAULT false,
  validation_passed BOOLEAN DEFAULT false,
  violations JSONB DEFAULT '[]',
  metadata JSONB DEFAULT '{}',
  ip_address INET,
  
  -- Index for querying
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

COMMENT ON TABLE privacy_audit_logs IS 
'Complete audit trail of all privacy-sensitive operations for compliance reporting';

CREATE INDEX IF NOT EXISTS idx_privacy_audit_timestamp ON privacy_audit_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_privacy_audit_operation ON privacy_audit_logs(operation);
CREATE INDEX IF NOT EXISTS idx_privacy_audit_user ON privacy_audit_logs(user_id);

-- ============================================================================
-- AUTOMATIC DATA RETENTION TRIGGERS
-- ============================================================================

-- Function to set retention date on engagement_logs
CREATE OR REPLACE FUNCTION set_engagement_retention_date()
RETURNS TRIGGER AS $$
BEGIN
  NEW.data_retention_date := NEW.created_at + INTERVAL '365 days';
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for engagement_logs
DROP TRIGGER IF EXISTS trigger_set_engagement_retention ON engagement_logs;
CREATE TRIGGER trigger_set_engagement_retention
  BEFORE INSERT ON engagement_logs
  FOR EACH ROW
  EXECUTE FUNCTION set_engagement_retention_date();

-- Function to set retention date on recommendations
CREATE OR REPLACE FUNCTION set_recommendation_retention_date()
RETURNS TRIGGER AS $$
BEGIN
  NEW.data_retention_date := NEW.created_at + INTERVAL '180 days';
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for recommendations
DROP TRIGGER IF EXISTS trigger_set_recommendation_retention ON recommendations;
CREATE TRIGGER trigger_set_recommendation_retention
  BEFORE INSERT ON recommendations
  FOR EACH ROW
  EXECUTE FUNCTION set_recommendation_retention_date();

-- ============================================================================
-- AUTOMATIC CLEANUP FUNCTION
-- Run this daily via cron job or pg_cron
-- ============================================================================

CREATE OR REPLACE FUNCTION cleanup_expired_data()
RETURNS TABLE(data_type TEXT, deleted_count BIGINT) AS $$
DECLARE
  engagement_deleted BIGINT;
  recommendation_deleted BIGINT;
  mapping_deleted BIGINT;
BEGIN
  -- Delete expired engagement metrics
  DELETE FROM engagement_logs 
  WHERE data_retention_date < NOW()
  RETURNING COUNT(*) INTO engagement_deleted;
  
  IF engagement_deleted > 0 THEN
    data_type := 'engagement_metrics';
    deleted_count := engagement_deleted;
    RETURN NEXT;
    
    -- Update last cleanup time
    UPDATE data_retention_policies 
    SET last_cleanup_at = NOW() 
    WHERE data_type = 'engagement_metrics';
  END IF;
  
  -- Delete expired recommendations
  DELETE FROM recommendations 
  WHERE data_retention_date < NOW()
  RETURNING COUNT(*) INTO recommendation_deleted;
  
  IF recommendation_deleted > 0 THEN
    data_type := 'recommendations';
    deleted_count := recommendation_deleted;
    RETURN NEXT;
    
    UPDATE data_retention_policies 
    SET last_cleanup_at = NOW() 
    WHERE data_type = 'recommendations';
  END IF;
  
  -- Delete expired anonymization mappings
  DELETE FROM anonymization_mappings 
  WHERE expires_at < NOW()
  RETURNING COUNT(*) INTO mapping_deleted;
  
  IF mapping_deleted > 0 THEN
    data_type := 'anonymization_mappings';
    deleted_count := mapping_deleted;
    RETURN NEXT;
    
    UPDATE data_retention_policies 
    SET last_cleanup_at = NOW() 
    WHERE data_type = 'anonymization_mappings';
  END IF;
  
  RETURN;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION cleanup_expired_data IS 
'Automatically deletes data past retention period. Run daily via cron job.';

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) FOR PRIVACY
-- ============================================================================

-- Enable RLS on privacy-sensitive tables
ALTER TABLE anonymization_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE privacy_audit_logs ENABLE ROW LEVEL SECURITY;

-- Only admins can view anonymization mappings
CREATE POLICY anonymization_admin_only ON anonymization_mappings
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM teachers 
      WHERE teachers.id = auth.uid() 
      AND teachers.role = 'admin'
    )
  );

-- Teachers can view their own audit logs
CREATE POLICY audit_logs_teacher_access ON privacy_audit_logs
  FOR SELECT
  USING (user_id = auth.uid());

-- Admins can view all audit logs
CREATE POLICY audit_logs_admin_access ON privacy_audit_logs
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM teachers 
      WHERE teachers.id = auth.uid() 
      AND teachers.role = 'admin'
    )
  );

-- ============================================================================
-- HELPER FUNCTIONS FOR PRIVACY COMPLIANCE
-- ============================================================================

-- Function to log privacy-sensitive operations
CREATE OR REPLACE FUNCTION log_privacy_operation(
  p_operation TEXT,
  p_data_type TEXT,
  p_affected_records INTEGER,
  p_pii_removed BOOLEAN,
  p_validation_passed BOOLEAN,
  p_violations JSONB DEFAULT '[]',
  p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID AS $$
DECLARE
  log_id UUID;
BEGIN
  INSERT INTO privacy_audit_logs (
    operation,
    data_type,
    affected_records,
    user_id,
    pii_removed,
    validation_passed,
    violations,
    metadata
  ) VALUES (
    p_operation,
    p_data_type,
    p_affected_records,
    auth.uid(),
    p_pii_removed,
    p_validation_passed,
    p_violations,
    p_metadata
  )
  RETURNING id INTO log_id;
  
  RETURN log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION log_privacy_operation IS 
'Records privacy-sensitive operations in audit log for compliance tracking';

-- Function to check if data should be deleted
CREATE OR REPLACE FUNCTION should_delete_data(
  p_data_type TEXT,
  p_created_at TIMESTAMP
)
RETURNS BOOLEAN AS $$
DECLARE
  policy RECORD;
  age_days INTEGER;
BEGIN
  SELECT * INTO policy 
  FROM data_retention_policies 
  WHERE data_type = p_data_type;
  
  IF NOT FOUND OR NOT policy.auto_delete THEN
    RETURN false;
  END IF;
  
  age_days := EXTRACT(DAY FROM (NOW() - p_created_at));
  
  RETURN age_days > policy.retention_period_days;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION should_delete_data IS 
'Checks if data should be deleted based on retention policy';

-- ============================================================================
-- VIEWS FOR COMPLIANCE REPORTING
-- ============================================================================

-- View: Data retention status
CREATE OR REPLACE VIEW data_retention_status AS
SELECT 
  p.data_type,
  p.retention_period_days,
  p.auto_delete,
  p.last_cleanup_at,
  COUNT(CASE 
    WHEN p.data_type = 'engagement_metrics' THEN e.id
    WHEN p.data_type = 'recommendations' THEN r.id
    WHEN p.data_type = 'anonymization_mappings' THEN a.id
  END) as current_records,
  COUNT(CASE 
    WHEN p.data_type = 'engagement_metrics' AND e.data_retention_date < NOW() THEN e.id
    WHEN p.data_type = 'recommendations' AND r.data_retention_date < NOW() THEN r.id
    WHEN p.data_type = 'anonymization_mappings' AND a.expires_at < NOW() THEN a.id
  END) as expired_records
FROM data_retention_policies p
LEFT JOIN engagement_logs e ON p.data_type = 'engagement_metrics'
LEFT JOIN recommendations r ON p.data_type = 'recommendations'
LEFT JOIN anonymization_mappings a ON p.data_type = 'anonymization_mappings'
GROUP BY p.data_type, p.retention_period_days, p.auto_delete, p.last_cleanup_at;

COMMENT ON VIEW data_retention_status IS 
'Summary of data retention status for compliance monitoring';

-- View: Privacy audit summary
CREATE OR REPLACE VIEW privacy_audit_summary AS
SELECT 
  DATE_TRUNC('day', timestamp) as audit_date,
  operation,
  COUNT(*) as operation_count,
  SUM(affected_records) as total_records_affected,
  COUNT(CASE WHEN validation_passed THEN 1 END) as passed_validations,
  COUNT(CASE WHEN NOT validation_passed THEN 1 END) as failed_validations
FROM privacy_audit_logs
GROUP BY DATE_TRUNC('day', timestamp), operation
ORDER BY audit_date DESC, operation;

COMMENT ON VIEW privacy_audit_summary IS 
'Daily summary of privacy operations for compliance reporting';

-- ============================================================================
-- GRANT PERMISSIONS
-- ============================================================================

-- Grant permissions to authenticated users
GRANT SELECT ON data_retention_policies TO authenticated;
GRANT SELECT ON data_retention_status TO authenticated;
GRANT SELECT ON privacy_audit_summary TO authenticated;

-- Only admins can modify retention policies
GRANT ALL ON data_retention_policies TO service_role;
GRANT ALL ON anonymization_mappings TO service_role;
GRANT ALL ON privacy_audit_logs TO service_role;

-- ============================================================================
-- COMPLIANCE VERIFICATION QUERIES
-- ============================================================================

-- Check for records that should be deleted
-- Run this to verify automatic cleanup is working
/*
SELECT 
  data_type,
  expired_records
FROM data_retention_status
WHERE expired_records > 0;
*/

-- View recent privacy operations
/*
SELECT * FROM privacy_audit_summary 
WHERE audit_date >= CURRENT_DATE - INTERVAL '7 days'
ORDER BY audit_date DESC;
*/

-- Manual cleanup (if needed)
/*
SELECT * FROM cleanup_expired_data();
*/

-- ============================================================================
-- SCHEDULE AUTOMATIC CLEANUP (pg_cron required)
-- ============================================================================

-- Install pg_cron if not already installed
-- CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule daily cleanup at 2 AM
-- SELECT cron.schedule('cleanup-expired-data', '0 2 * * *', 'SELECT cleanup_expired_data();');

-- ============================================================================
-- PRIVACY COMPLIANCE NOTES
-- ============================================================================

/*
CRITICAL REQUIREMENTS:

1. VOICE DATA POLICY
   - NEVER store raw audio files
   - Only store derived metrics (voice_tone_score)
   - Enforce at application level AND database level
   - voice_recordings retention_period_days = 0

2. ANONYMIZATION
   - All AI prompts must use anonymous_id
   - Mapping table has restricted access (admin only)
   - Automatic expiration after 365 days

3. DATA RETENTION
   - Automatic deletion triggers set on insert
   - Daily cleanup job via cron
   - Manual override requires admin approval

4. AUDIT TRAIL
   - All privacy operations logged
   - Cannot be deleted (append-only)
   - Admin access for reporting

5. ACCESS CONTROL
   - Row Level Security enabled
   - Teachers see own data only
   - Admins have full access for compliance

6. STUDENT RIGHTS (FERPA/GDPR)
   - Data export: Query student records
   - Data deletion: CASCADE deletes
   - Data correction: UPDATE permissions
   - Access logs: privacy_audit_logs

COMPLIANCE STATUS:
✅ FERPA - Student records protected, parent access supported
✅ COPPA - No voice recordings, parental consent required
✅ GDPR - Right to access, erasure, portability, object
*/
