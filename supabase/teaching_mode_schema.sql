-- ============================================================================
-- AI TEACHING MODE SYSTEM - DATABASE SCHEMA
-- Stores teacher preferences and teaching mode history
-- ============================================================================

-- ============================================================================
-- TEACHER SETTINGS TABLE
-- Stores current teaching mode and preferences
-- ============================================================================

CREATE TABLE IF NOT EXISTS teacher_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  teaching_mode TEXT NOT NULL DEFAULT 'traditional',
  auto_suggest BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT unique_teacher_settings UNIQUE(teacher_id),
  CONSTRAINT valid_teaching_mode CHECK (teaching_mode IN ('traditional', 'interactive', 'remedial', 'advanced'))
);

COMMENT ON TABLE teacher_settings IS 
'Stores teacher preferences for AI teaching mode system';

COMMENT ON COLUMN teacher_settings.teaching_mode IS 
'Current active teaching mode: traditional, interactive, remedial, or advanced';

COMMENT ON COLUMN teacher_settings.auto_suggest IS 
'Whether to automatically suggest mode changes based on class metrics';

-- Create index for fast lookups
CREATE INDEX IF NOT EXISTS idx_teacher_settings_teacher ON teacher_settings(teacher_id);

-- ============================================================================
-- TEACHING MODE HISTORY TABLE
-- Tracks when teachers switch between modes
-- ============================================================================

CREATE TABLE IF NOT EXISTS teaching_mode_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  mode TEXT NOT NULL,
  changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  reason TEXT,
  metrics_snapshot JSONB,
  
  CONSTRAINT valid_mode CHECK (mode IN ('traditional', 'interactive', 'remedial', 'advanced'))
);

COMMENT ON TABLE teaching_mode_history IS 
'Audit trail of teaching mode changes for analytics and recommendations';

COMMENT ON COLUMN teaching_mode_history.metrics_snapshot IS 
'Class metrics at the time of mode change for analysis';

-- Create index for querying history
CREATE INDEX IF NOT EXISTS idx_teaching_mode_history_teacher ON teaching_mode_history(teacher_id);
CREATE INDEX IF NOT EXISTS idx_teaching_mode_history_date ON teaching_mode_history(changed_at DESC);

-- ============================================================================
-- MODE RECOMMENDATION CACHE TABLE
-- Caches AI recommendations to avoid recalculation
-- ============================================================================

CREATE TABLE IF NOT EXISTS mode_recommendations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  suggested_mode TEXT NOT NULL,
  confidence INTEGER NOT NULL,
  reasoning JSONB,
  class_metrics JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '24 hours'),
  
  CONSTRAINT valid_confidence CHECK (confidence >= 0 AND confidence <= 100),
  CONSTRAINT valid_suggested_mode CHECK (suggested_mode IN ('traditional', 'interactive', 'remedial', 'advanced'))
);

COMMENT ON TABLE mode_recommendations IS 
'Caches AI mode recommendations to improve performance';

-- Create index for cache lookups
CREATE INDEX IF NOT EXISTS idx_mode_recommendations_teacher ON mode_recommendations(teacher_id);
CREATE INDEX IF NOT EXISTS idx_mode_recommendations_expires ON mode_recommendations(expires_at);

-- Automatically delete expired recommendations
CREATE OR REPLACE FUNCTION cleanup_expired_recommendations()
RETURNS void AS $$
BEGIN
  DELETE FROM mode_recommendations WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- TRIGGER: Update timestamp on teacher_settings
-- ============================================================================

CREATE OR REPLACE FUNCTION update_teacher_settings_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_teacher_settings ON teacher_settings;
CREATE TRIGGER trigger_update_teacher_settings
  BEFORE UPDATE ON teacher_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_teacher_settings_timestamp();

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE teacher_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE teaching_mode_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE mode_recommendations ENABLE ROW LEVEL SECURITY;

-- Teachers can only view/modify their own settings
CREATE POLICY teacher_settings_own ON teacher_settings
  FOR ALL
  USING (teacher_id = auth.uid());

-- Teachers can view their own history
CREATE POLICY teaching_mode_history_own ON teaching_mode_history
  FOR SELECT
  USING (teacher_id = auth.uid());

-- Teachers can view their own recommendations
CREATE POLICY mode_recommendations_own ON mode_recommendations
  FOR SELECT
  USING (teacher_id = auth.uid());

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Function to get current teaching mode for a teacher
CREATE OR REPLACE FUNCTION get_teaching_mode(p_teacher_id UUID)
RETURNS TEXT AS $$
DECLARE
  current_mode TEXT;
BEGIN
  SELECT teaching_mode INTO current_mode
  FROM teacher_settings
  WHERE teacher_id = p_teacher_id;
  
  IF NOT FOUND THEN
    RETURN 'traditional'; -- Default mode
  END IF;
  
  RETURN current_mode;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get mode change frequency
CREATE OR REPLACE FUNCTION get_mode_change_frequency(p_teacher_id UUID)
RETURNS TABLE(
  mode TEXT,
  change_count BIGINT,
  avg_duration_days NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    h.mode,
    COUNT(*) as change_count,
    AVG(EXTRACT(EPOCH FROM (LEAD(h.changed_at) OVER (ORDER BY h.changed_at) - h.changed_at)) / 86400) as avg_duration_days
  FROM teaching_mode_history h
  WHERE h.teacher_id = p_teacher_id
  GROUP BY h.mode
  ORDER BY change_count DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- INITIAL DATA
-- ============================================================================

-- Insert default settings for existing teachers
INSERT INTO teacher_settings (teacher_id, teaching_mode)
SELECT id, 'traditional'
FROM teachers
WHERE NOT EXISTS (
  SELECT 1 FROM teacher_settings WHERE teacher_id = teachers.id
)
ON CONFLICT (teacher_id) DO NOTHING;

-- ============================================================================
-- VIEWS FOR ANALYTICS
-- ============================================================================

-- View: Mode distribution across all teachers
CREATE OR REPLACE VIEW mode_distribution AS
SELECT 
  teaching_mode,
  COUNT(*) as teacher_count,
  ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM teacher_settings), 2) as percentage
FROM teacher_settings
GROUP BY teaching_mode
ORDER BY teacher_count DESC;

COMMENT ON VIEW mode_distribution IS 
'Shows distribution of teaching modes across all teachers';

-- View: Recent mode changes
CREATE OR REPLACE VIEW recent_mode_changes AS
SELECT 
  h.teacher_id,
  t.full_name as teacher_name,
  h.mode,
  h.changed_at,
  h.reason
FROM teaching_mode_history h
JOIN teachers t ON h.teacher_id = t.id
ORDER BY h.changed_at DESC
LIMIT 50;

COMMENT ON VIEW recent_mode_changes IS 
'Shows the 50 most recent teaching mode changes';

-- ============================================================================
-- GRANT PERMISSIONS
-- ============================================================================

GRANT SELECT, INSERT, UPDATE ON teacher_settings TO authenticated;
GRANT SELECT, INSERT ON teaching_mode_history TO authenticated;
GRANT SELECT ON mode_recommendations TO authenticated;
GRANT SELECT ON mode_distribution TO authenticated;
GRANT SELECT ON recent_mode_changes TO authenticated;

-- ============================================================================
-- USAGE EXAMPLES
-- ============================================================================

/*
-- Get current teaching mode for a teacher
SELECT get_teaching_mode('teacher-uuid-here');

-- Get mode change frequency
SELECT * FROM get_mode_change_frequency('teacher-uuid-here');

-- View mode distribution
SELECT * FROM mode_distribution;

-- View recent changes
SELECT * FROM recent_mode_changes;

-- Update teaching mode
UPDATE teacher_settings 
SET teaching_mode = 'interactive' 
WHERE teacher_id = 'teacher-uuid-here';

-- Insert mode change history
INSERT INTO teaching_mode_history (teacher_id, mode, reason, metrics_snapshot)
VALUES (
  'teacher-uuid-here',
  'interactive',
  'AI recommendation based on high engagement',
  '{"averageEngagement": 85, "averagePerformance": 78}'::jsonb
);
*/
