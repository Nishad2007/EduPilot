-- ============================================================================
-- Assessment Generator Schema Updates
-- ============================================================================
-- This file contains updates to support AI-generated assessments
-- Run this AFTER the main schema if needed
-- ============================================================================

-- Add columns to existing assessments table if they don't exist
DO $$
BEGIN
    -- Add class_id if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='assessments' AND column_name='class_id') THEN
        ALTER TABLE assessments ADD COLUMN class_id UUID REFERENCES classes(id) ON DELETE CASCADE;
    END IF;

    -- Add teacher_id if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='assessments' AND column_name='teacher_id') THEN
        ALTER TABLE assessments ADD COLUMN teacher_id UUID REFERENCES teachers(id) ON DELETE CASCADE;
    END IF;

    -- Add topic if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='assessments' AND column_name='topic') THEN
        ALTER TABLE assessments ADD COLUMN topic TEXT;
    END IF;

    -- Add difficulty if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='assessments' AND column_name='difficulty') THEN
        ALTER TABLE assessments ADD COLUMN difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard'));
    END IF;

    -- Add questions JSONB column if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='assessments' AND column_name='questions') THEN
        ALTER TABLE assessments ADD COLUMN questions JSONB;
    END IF;

    -- Add metadata JSONB column if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='assessments' AND column_name='metadata') THEN
        ALTER TABLE assessments ADD COLUMN metadata JSONB;
    END IF;

    -- Add total_points if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='assessments' AND column_name='total_points') THEN
        ALTER TABLE assessments ADD COLUMN total_points INTEGER;
    END IF;
END $$;

-- Update assessment_type constraint to include 'ai_generated'
DO $$
BEGIN
    ALTER TABLE assessments DROP CONSTRAINT IF EXISTS assessments_assessment_type_check;
    ALTER TABLE assessments ADD CONSTRAINT assessments_assessment_type_check 
        CHECK (assessment_type IN ('test', 'quiz', 'assignment', 'exam', 'project', 'ai_generated'));
END $$;

-- Make student_id nullable for template assessments
ALTER TABLE assessments ALTER COLUMN student_id DROP NOT NULL;
ALTER TABLE assessments ALTER COLUMN score DROP NOT NULL;
ALTER TABLE assessments ALTER COLUMN max_score DROP NOT NULL;
ALTER TABLE assessments ALTER COLUMN date DROP NOT NULL;

-- Add indexes for AI-generated assessments
CREATE INDEX IF NOT EXISTS idx_assessments_class_id ON assessments(class_id);
CREATE INDEX IF NOT EXISTS idx_assessments_teacher_id ON assessments(teacher_id);
CREATE INDEX IF NOT EXISTS idx_assessments_topic ON assessments(topic);
CREATE INDEX IF NOT EXISTS idx_assessments_difficulty ON assessments(difficulty);
CREATE INDEX IF NOT EXISTS idx_assessments_type ON assessments(assessment_type);

-- Add RLS policies for class-based and teacher-based assessments
DROP POLICY IF EXISTS "Teachers can view class assessments" ON assessments;
CREATE POLICY "Teachers can view class assessments"
ON assessments FOR SELECT
USING (
    teacher_id::TEXT = auth.uid()::TEXT
    OR
    EXISTS (
        SELECT 1 FROM students
        JOIN teachers ON students.teacher_id = teachers.id
        WHERE students.id = assessments.student_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

DROP POLICY IF EXISTS "Teachers can insert class assessments" ON assessments;
CREATE POLICY "Teachers can insert class assessments"
ON assessments FOR INSERT
WITH CHECK (
    teacher_id::TEXT = auth.uid()::TEXT
    OR
    EXISTS (
        SELECT 1 FROM students
        JOIN teachers ON students.teacher_id = teachers.id
        WHERE students.id = assessments.student_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

-- View for AI-generated assessments only
CREATE OR REPLACE VIEW ai_generated_assessments AS
SELECT 
    a.id,
    a.class_id,
    a.teacher_id,
    a.subject,
    a.title,
    a.topic,
    a.difficulty,
    a.questions,
    a.metadata,
    a.total_points,
    a.created_at,
    c.name as class_name,
    c.grade_level,
    t.name as teacher_name
FROM assessments a
LEFT JOIN classes c ON a.class_id = c.id
LEFT JOIN teachers t ON a.teacher_id = t.id
WHERE a.assessment_type = 'ai_generated'
ORDER BY a.created_at DESC;

-- Function to get assessment statistics
CREATE OR REPLACE FUNCTION get_assessment_stats(p_teacher_id UUID)
RETURNS TABLE(
    total_assessments BIGINT,
    ai_generated_count BIGINT,
    manual_count BIGINT,
    total_students_assessed BIGINT,
    avg_score NUMERIC
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*) as total_assessments,
        COUNT(*) FILTER (WHERE assessment_type = 'ai_generated') as ai_generated_count,
        COUNT(*) FILTER (WHERE assessment_type != 'ai_generated') as manual_count,
        COUNT(DISTINCT student_id) as total_students_assessed,
        ROUND(AVG(score), 2) as avg_score
    FROM assessments
    WHERE teacher_id = p_teacher_id;
END;
$$ LANGUAGE plpgsql;

RAISE NOTICE 'Assessment generator schema updates applied successfully!';
