-- Student AI Analytics Table
-- Stores ML predictions and analytics for each student

CREATE TABLE IF NOT EXISTS student_ai_analytics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  
  -- Performance Predictions
  predicted_score DECIMAL(5,2) CHECK (predicted_score >= 0 AND predicted_score <= 100),
  performance_category TEXT CHECK (performance_category IN ('excellent', 'good', 'average', 'below_average', 'needs_attention')),
  
  -- Risk Assessment
  risk_level TEXT NOT NULL CHECK (risk_level IN ('low', 'medium', 'high')),
  risk_factors TEXT[] DEFAULT '{}',
  risk_probabilities JSONB DEFAULT '{}',
  
  -- Engagement Metrics
  engagement_index DECIMAL(5,2) CHECK (engagement_index >= 0 AND engagement_index <= 100),
  
  -- Trends
  trend TEXT CHECK (trend IN ('improving', 'stable', 'declining')),
  learning_pattern TEXT,
  
  -- Learning Gaps
  weak_topics TEXT[] DEFAULT '{}',
  
  -- AI Recommendations
  recommendations JSONB DEFAULT '[]',
  
  -- Confidence & Metadata
  confidence_score DECIMAL(3,2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
  model_version TEXT NOT NULL,
  
  -- Additional metadata
  metadata JSONB DEFAULT '{}',
  
  -- Timestamps
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_student_ai_analytics_student_id ON student_ai_analytics(student_id);
CREATE INDEX IF NOT EXISTS idx_student_ai_analytics_risk_level ON student_ai_analytics(risk_level);
CREATE INDEX IF NOT EXISTS idx_student_ai_analytics_generated_at ON student_ai_analytics(generated_at DESC);
CREATE INDEX IF NOT EXISTS idx_student_ai_analytics_trend ON student_ai_analytics(trend);

-- Index for latest analytics per student
CREATE INDEX IF NOT EXISTS idx_student_ai_analytics_latest 
ON student_ai_analytics(student_id, generated_at DESC);

-- Updated timestamp trigger
CREATE OR REPLACE FUNCTION update_student_ai_analytics_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_student_ai_analytics_updated_at
BEFORE UPDATE ON student_ai_analytics
FOR EACH ROW
EXECUTE FUNCTION update_student_ai_analytics_updated_at();

-- Row Level Security (RLS)
ALTER TABLE student_ai_analytics ENABLE ROW LEVEL SECURITY;

-- Teachers can view analytics for their students
CREATE POLICY "Teachers can view their students' analytics"
ON student_ai_analytics
FOR SELECT
USING (
  student_id IN (
    SELECT s.id FROM students s
    JOIN classes c ON s.class_id = c.id
    WHERE c.teacher_id = auth.uid()
  )
);

-- System can insert analytics
CREATE POLICY "System can insert analytics"
ON student_ai_analytics
FOR INSERT
WITH CHECK (true);

-- Teachers can update analytics for their students
CREATE POLICY "Teachers can update their students' analytics"
ON student_ai_analytics
FOR UPDATE
USING (
  student_id IN (
    SELECT s.id FROM students s
    JOIN classes c ON s.class_id = c.id
    WHERE c.teacher_id = auth.uid()
  )
);

-- View for latest analytics per student
CREATE OR REPLACE VIEW latest_student_analytics AS
SELECT DISTINCT ON (student_id)
  *
FROM student_ai_analytics
ORDER BY student_id, generated_at DESC;

-- Materialized view for class-level aggregations
CREATE MATERIALIZED VIEW IF NOT EXISTS class_analytics_summary AS
SELECT 
  c.id as class_id,
  c.name as class_name,
  c.teacher_id,
  COUNT(DISTINCT sa.student_id) as total_students_analyzed,
  
  -- Risk distribution
  COUNT(CASE WHEN sa.risk_level = 'high' THEN 1 END) as high_risk_count,
  COUNT(CASE WHEN sa.risk_level = 'medium' THEN 1 END) as medium_risk_count,
  COUNT(CASE WHEN sa.risk_level = 'low' THEN 1 END) as low_risk_count,
  
  -- Performance metrics
  AVG(sa.predicted_score) as avg_predicted_score,
  AVG(sa.engagement_index) as avg_engagement_index,
  AVG(sa.confidence_score) as avg_confidence,
  
  -- Trends
  COUNT(CASE WHEN sa.trend = 'improving' THEN 1 END) as improving_count,
  COUNT(CASE WHEN sa.trend = 'declining' THEN 1 END) as declining_count,
  COUNT(CASE WHEN sa.trend = 'stable' THEN 1 END) as stable_count,
  
  MAX(sa.generated_at) as last_analysis_date
FROM classes c
LEFT JOIN students s ON s.class_id = c.id
LEFT JOIN latest_student_analytics sa ON sa.student_id = s.id
GROUP BY c.id, c.name, c.teacher_id;

-- Index on materialized view
CREATE INDEX IF NOT EXISTS idx_class_analytics_summary_teacher 
ON class_analytics_summary(teacher_id);

-- Function to refresh class analytics
CREATE OR REPLACE FUNCTION refresh_class_analytics()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY class_analytics_summary;
END;
$$ LANGUAGE plpgsql;

-- Comments for documentation
COMMENT ON TABLE student_ai_analytics IS 'Stores ML-generated analytics and predictions for students';
COMMENT ON COLUMN student_ai_analytics.predicted_score IS 'ML-predicted future performance score (0-100)';
COMMENT ON COLUMN student_ai_analytics.risk_level IS 'Student risk classification (low/medium/high)';
COMMENT ON COLUMN student_ai_analytics.engagement_index IS 'Overall engagement score (0-100)';
COMMENT ON COLUMN student_ai_analytics.recommendations IS 'AI-generated recommendations as JSON array';
COMMENT ON COLUMN student_ai_analytics.confidence_score IS 'Model confidence in predictions (0-1)';
COMMENT ON COLUMN student_ai_analytics.model_version IS 'Version of ML model used for predictions';
