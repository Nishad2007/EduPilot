-- ============================================================================
-- EduPilot AI Database Schema
-- ============================================================================
-- This schema creates all necessary tables, relationships, indexes, and
-- Row Level Security policies for the EduPilot AI application.
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- TABLE: teachers
-- ============================================================================
-- Stores teacher information and credentials
-- Links to auth.users for authentication
-- ============================================================================

CREATE TABLE IF NOT EXISTS teachers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    subject TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    
    -- Constraints
    CONSTRAINT teachers_email_check CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT teachers_name_check CHECK (char_length(name) >= 2)
);

-- Index for faster email lookups
CREATE INDEX IF NOT EXISTS idx_teachers_email ON teachers(email);
CREATE INDEX IF NOT EXISTS idx_teachers_subject ON teachers(subject);
CREATE INDEX IF NOT EXISTS idx_teachers_created_at ON teachers(created_at DESC);

-- ============================================================================
-- TABLE: students
-- ============================================================================
-- Stores student information
-- Each student is associated with a teacher
-- ============================================================================

CREATE TABLE IF NOT EXISTS students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    class TEXT NOT NULL,
    roll_number TEXT NOT NULL,
    teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    
    -- Constraints
    CONSTRAINT students_name_check CHECK (char_length(name) >= 2),
    CONSTRAINT students_class_check CHECK (char_length(class) >= 1),
    CONSTRAINT students_roll_number_check CHECK (char_length(roll_number) >= 1),
    -- Unique constraint: one roll number per class per teacher
    CONSTRAINT students_roll_number_unique UNIQUE (teacher_id, class, roll_number)
);

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_students_teacher_id ON students(teacher_id);
CREATE INDEX IF NOT EXISTS idx_students_class ON students(class);
CREATE INDEX IF NOT EXISTS idx_students_roll_number ON students(roll_number);
CREATE INDEX IF NOT EXISTS idx_students_teacher_class ON students(teacher_id, class);
CREATE INDEX IF NOT EXISTS idx_students_created_at ON students(created_at DESC);

-- ============================================================================
-- TABLE: attendance
-- ============================================================================
-- Tracks daily attendance records for students
-- ============================================================================

CREATE TABLE IF NOT EXISTS attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    
    -- Constraints
    -- One attendance record per student per day
    CONSTRAINT attendance_student_date_unique UNIQUE (student_id, date)
);

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date DESC);
CREATE INDEX IF NOT EXISTS idx_attendance_status ON attendance(status);
CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON attendance(student_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_attendance_created_at ON attendance(created_at DESC);

-- ============================================================================
-- TABLE: assessments
-- ============================================================================
-- Stores assessment/test scores for students
-- ============================================================================

CREATE TABLE IF NOT EXISTS assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
    teacher_id UUID REFERENCES teachers(id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    title TEXT NOT NULL,
    topic TEXT,
    difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
    score NUMERIC(6,2) CHECK (score >= 0),
    max_score NUMERIC(6,2) CHECK (max_score > 0),
    date DATE DEFAULT CURRENT_DATE,
    assessment_type TEXT DEFAULT 'test' CHECK (assessment_type IN ('test', 'quiz', 'assignment', 'exam', 'project', 'ai_generated')),
    questions JSONB,
    metadata JSONB,
    total_points INTEGER,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    
    -- Constraints
    CONSTRAINT assessments_score_check CHECK (score IS NULL OR score <= max_score),
    CONSTRAINT assessments_subject_check CHECK (char_length(subject) >= 1),
    -- Either student_id (for results) or class_id (for templates) must be set
    CONSTRAINT assessments_target_check CHECK (student_id IS NOT NULL OR class_id IS NOT NULL)
);

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_assessments_student_id ON assessments(student_id);
CREATE INDEX IF NOT EXISTS idx_assessments_subject ON assessments(subject);
CREATE INDEX IF NOT EXISTS idx_assessments_date ON assessments(date DESC);
CREATE INDEX IF NOT EXISTS idx_assessments_student_subject ON assessments(student_id, subject);
CREATE INDEX IF NOT EXISTS idx_assessments_student_date ON assessments(student_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_assessments_type ON assessments(assessment_type);
CREATE INDEX IF NOT EXISTS idx_assessments_created_at ON assessments(created_at DESC);

-- ============================================================================
-- TABLE: engagement_logs
-- ============================================================================
-- Tracks student engagement metrics
-- AI-powered analysis of classroom participation
-- ============================================================================

CREATE TABLE IF NOT EXISTS engagement_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    voice_tone_score NUMERIC(4,2) CHECK (voice_tone_score >= 0 AND voice_tone_score <= 10),
    question_frequency INTEGER DEFAULT 0 CHECK (question_frequency >= 0),
    participation_score NUMERIC(4,2) CHECK (participation_score >= 0 AND participation_score <= 10),
    behavioral_score NUMERIC(4,2) CHECK (behavioral_score >= 0 AND behavioral_score <= 10),
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    session_duration INTEGER, -- in minutes
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    
    -- Constraints
    -- One engagement log per student per day
    CONSTRAINT engagement_logs_student_date_unique UNIQUE (student_id, date)
);

-- Indexes for faster queries and analytics
CREATE INDEX IF NOT EXISTS idx_engagement_logs_student_id ON engagement_logs(student_id);
CREATE INDEX IF NOT EXISTS idx_engagement_logs_date ON engagement_logs(date DESC);
CREATE INDEX IF NOT EXISTS idx_engagement_logs_student_date ON engagement_logs(student_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_engagement_logs_participation_score ON engagement_logs(participation_score DESC);
CREATE INDEX IF NOT EXISTS idx_engagement_logs_behavioral_score ON engagement_logs(behavioral_score DESC);
CREATE INDEX IF NOT EXISTS idx_engagement_logs_created_at ON engagement_logs(created_at DESC);

-- ============================================================================
-- COMPOSITE INDEXES FOR COMMON QUERIES
-- ============================================================================

-- For fetching all data for a specific student
CREATE INDEX IF NOT EXISTS idx_students_comprehensive 
ON students(teacher_id, class, id);

-- For attendance analytics by date range
CREATE INDEX IF NOT EXISTS idx_attendance_analytics 
ON attendance(student_id, date DESC, status);

-- For assessment performance trends
CREATE INDEX IF NOT EXISTS idx_assessments_performance 
ON assessments(student_id, subject, date DESC, score);

-- For engagement trend analysis
CREATE INDEX IF NOT EXISTS idx_engagement_trends 
ON engagement_logs(student_id, date DESC, participation_score, behavioral_score);

-- ============================================================================
-- FUNCTIONS AND TRIGGERS
-- ============================================================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at on all tables
CREATE TRIGGER update_teachers_updated_at 
BEFORE UPDATE ON teachers
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_students_updated_at 
BEFORE UPDATE ON students
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_attendance_updated_at 
BEFORE UPDATE ON attendance
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assessments_updated_at 
BEFORE UPDATE ON assessments
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_engagement_logs_updated_at 
BEFORE UPDATE ON engagement_logs
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- HELPER FUNCTIONS FOR ANALYTICS
-- ============================================================================

-- Function to calculate attendance percentage for a student
CREATE OR REPLACE FUNCTION get_student_attendance_percentage(
    p_student_id UUID,
    p_start_date DATE DEFAULT NULL,
    p_end_date DATE DEFAULT NULL
)
RETURNS NUMERIC AS $$
DECLARE
    total_days INTEGER;
    present_days INTEGER;
BEGIN
    -- Count total days
    SELECT COUNT(*) INTO total_days
    FROM attendance
    WHERE student_id = p_student_id
        AND (p_start_date IS NULL OR date >= p_start_date)
        AND (p_end_date IS NULL OR date <= p_end_date);
    
    -- Return 0 if no attendance records
    IF total_days = 0 THEN
        RETURN 0;
    END IF;
    
    -- Count present and late days (both count as attended)
    SELECT COUNT(*) INTO present_days
    FROM attendance
    WHERE student_id = p_student_id
        AND status IN ('present', 'late')
        AND (p_start_date IS NULL OR date >= p_start_date)
        AND (p_end_date IS NULL OR date <= p_end_date);
    
    -- Return percentage
    RETURN ROUND((present_days::NUMERIC / total_days::NUMERIC) * 100, 2);
END;
$$ LANGUAGE plpgsql;

-- Function to calculate average assessment score for a student
CREATE OR REPLACE FUNCTION get_student_average_score(
    p_student_id UUID,
    p_subject TEXT DEFAULT NULL,
    p_start_date DATE DEFAULT NULL,
    p_end_date DATE DEFAULT NULL
)
RETURNS NUMERIC AS $$
DECLARE
    avg_percentage NUMERIC;
BEGIN
    SELECT ROUND(AVG((score / max_score) * 100), 2) INTO avg_percentage
    FROM assessments
    WHERE student_id = p_student_id
        AND (p_subject IS NULL OR subject = p_subject)
        AND (p_start_date IS NULL OR date >= p_start_date)
        AND (p_end_date IS NULL OR date <= p_end_date);
    
    RETURN COALESCE(avg_percentage, 0);
END;
$$ LANGUAGE plpgsql;

-- Function to calculate average engagement score
CREATE OR REPLACE FUNCTION get_student_engagement_average(
    p_student_id UUID,
    p_start_date DATE DEFAULT NULL,
    p_end_date DATE DEFAULT NULL
)
RETURNS NUMERIC AS $$
DECLARE
    avg_engagement NUMERIC;
BEGIN
    SELECT ROUND(AVG((
        COALESCE(voice_tone_score, 0) + 
        COALESCE(participation_score, 0) + 
        COALESCE(behavioral_score, 0)
    ) / 3), 2) INTO avg_engagement
    FROM engagement_logs
    WHERE student_id = p_student_id
        AND (p_start_date IS NULL OR date >= p_start_date)
        AND (p_end_date IS NULL OR date <= p_end_date);
    
    RETURN COALESCE(avg_engagement, 0);
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- View: Student performance summary
CREATE OR REPLACE VIEW student_performance_summary AS
SELECT 
    s.id AS student_id,
    s.name AS student_name,
    s.class,
    s.roll_number,
    t.name AS teacher_name,
    t.subject AS teacher_subject,
    COUNT(DISTINCT a.id) AS total_assessments,
    ROUND(AVG((a.score / a.max_score) * 100), 2) AS average_score,
    COUNT(DISTINCT att.id) FILTER (WHERE att.status = 'present') AS days_present,
    COUNT(DISTINCT att.id) FILTER (WHERE att.status = 'absent') AS days_absent,
    ROUND(
        (COUNT(DISTINCT att.id) FILTER (WHERE att.status = 'present')::NUMERIC / 
        NULLIF(COUNT(DISTINCT att.id)::NUMERIC, 0)) * 100, 
        2
    ) AS attendance_percentage,
    ROUND(AVG(el.participation_score), 2) AS avg_participation,
    ROUND(AVG(el.behavioral_score), 2) AS avg_behavioral
FROM students s
LEFT JOIN teachers t ON s.teacher_id = t.id
LEFT JOIN assessments a ON s.id = a.student_id
LEFT JOIN attendance att ON s.id = att.student_id
LEFT JOIN engagement_logs el ON s.id = el.student_id
GROUP BY s.id, s.name, s.class, s.roll_number, t.name, t.subject;

-- View: Teacher dashboard summary
CREATE OR REPLACE VIEW teacher_dashboard_summary AS
SELECT 
    t.id AS teacher_id,
    t.name AS teacher_name,
    t.subject,
    COUNT(DISTINCT s.id) AS total_students,
    COUNT(DISTINCT s.class) AS total_classes,
    ROUND(AVG((a.score / a.max_score) * 100), 2) AS class_average_score,
    ROUND(
        (COUNT(att.id) FILTER (WHERE att.status = 'present')::NUMERIC / 
        NULLIF(COUNT(att.id)::NUMERIC, 0)) * 100, 
        2
    ) AS overall_attendance_rate,
    ROUND(AVG(el.participation_score), 2) AS avg_class_participation
FROM teachers t
LEFT JOIN students s ON t.id = s.teacher_id
LEFT JOIN assessments a ON s.id = a.student_id
LEFT JOIN attendance att ON s.id = att.student_id
LEFT JOIN engagement_logs el ON s.id = el.student_id
GROUP BY t.id, t.name, t.subject;

-- View: Recent activity feed
CREATE OR REPLACE VIEW recent_activity AS
SELECT 
    'attendance' AS activity_type,
    att.id AS activity_id,
    s.name AS student_name,
    s.class,
    t.name AS teacher_name,
    att.status AS detail,
    att.created_at
FROM attendance att
JOIN students s ON att.student_id = s.id
JOIN teachers t ON s.teacher_id = t.id
UNION ALL
SELECT 
    'assessment' AS activity_type,
    a.id AS activity_id,
    s.name AS student_name,
    s.class,
    t.name AS teacher_name,
    a.subject || ': ' || ROUND((a.score / a.max_score) * 100, 0)::TEXT || '%' AS detail,
    a.created_at
FROM assessments a
JOIN students s ON a.student_id = s.id
JOIN teachers t ON s.teacher_id = t.id
UNION ALL
SELECT 
    'engagement' AS activity_type,
    el.id AS activity_id,
    s.name AS student_name,
    s.class,
    t.name AS teacher_name,
    'Participation: ' || el.participation_score::TEXT AS detail,
    el.created_at
FROM engagement_logs el
JOIN students s ON el.student_id = s.id
JOIN teachers t ON s.teacher_id = t.id
ORDER BY created_at DESC
LIMIT 100;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE engagement_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- RLS POLICIES: Teachers
-- ============================================================================

-- Teachers can view their own record
CREATE POLICY "Teachers can view own record"
ON teachers FOR SELECT
USING (auth.uid()::TEXT = id::TEXT);

-- Teachers can update their own record
CREATE POLICY "Teachers can update own record"
ON teachers FOR UPDATE
USING (auth.uid()::TEXT = id::TEXT);

-- Allow insert for new teachers (during signup)
CREATE POLICY "Allow teacher signup"
ON teachers FOR INSERT
WITH CHECK (true);

-- ============================================================================
-- RLS POLICIES: Students
-- ============================================================================

-- Teachers can view their own students
CREATE POLICY "Teachers can view own students"
ON students FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM teachers
        WHERE teachers.id = students.teacher_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

-- Teachers can insert students
CREATE POLICY "Teachers can insert own students"
ON students FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM teachers
        WHERE teachers.id = students.teacher_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

-- Teachers can update their own students
CREATE POLICY "Teachers can update own students"
ON students FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM teachers
        WHERE teachers.id = students.teacher_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

-- Teachers can delete their own students
CREATE POLICY "Teachers can delete own students"
ON students FOR DELETE
USING (
    EXISTS (
        SELECT 1 FROM teachers
        WHERE teachers.id = students.teacher_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

-- ============================================================================
-- RLS POLICIES: Attendance
-- ============================================================================

-- Teachers can view attendance for their students
CREATE POLICY "Teachers can view student attendance"
ON attendance FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM students
        JOIN teachers ON students.teacher_id = teachers.id
        WHERE students.id = attendance.student_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

-- Teachers can insert attendance
CREATE POLICY "Teachers can insert attendance"
ON attendance FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM students
        JOIN teachers ON students.teacher_id = teachers.id
        WHERE students.id = attendance.student_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

-- Teachers can update attendance
CREATE POLICY "Teachers can update attendance"
ON attendance FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM students
        JOIN teachers ON students.teacher_id = teachers.id
        WHERE students.id = attendance.student_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

-- Teachers can delete attendance
CREATE POLICY "Teachers can delete attendance"
ON attendance FOR DELETE
USING (
    EXISTS (
        SELECT 1 FROM students
        JOIN teachers ON students.teacher_id = teachers.id
        WHERE students.id = attendance.student_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

-- ============================================================================
-- RLS POLICIES: Assessments
-- ============================================================================

-- Teachers can view assessments for their students
CREATE POLICY "Teachers can view student assessments"
ON assessments FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM students
        JOIN teachers ON students.teacher_id = teachers.id
        WHERE students.id = assessments.student_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

-- Teachers can insert assessments
CREATE POLICY "Teachers can insert assessments"
ON assessments FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM students
        JOIN teachers ON students.teacher_id = teachers.id
        WHERE students.id = assessments.student_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

-- Teachers can update assessments
CREATE POLICY "Teachers can update assessments"
ON assessments FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM students
        JOIN teachers ON students.teacher_id = teachers.id
        WHERE students.id = assessments.student_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

-- Teachers can delete assessments
CREATE POLICY "Teachers can delete assessments"
ON assessments FOR DELETE
USING (
    EXISTS (
        SELECT 1 FROM students
        JOIN teachers ON students.teacher_id = teachers.id
        WHERE students.id = assessments.student_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

-- ============================================================================
-- RLS POLICIES: Engagement Logs
-- ============================================================================

-- Teachers can view engagement logs for their students
CREATE POLICY "Teachers can view student engagement"
ON engagement_logs FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM students
        JOIN teachers ON students.teacher_id = teachers.id
        WHERE students.id = engagement_logs.student_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

-- Teachers can insert engagement logs
CREATE POLICY "Teachers can insert engagement"
ON engagement_logs FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM students
        JOIN teachers ON students.teacher_id = teachers.id
        WHERE students.id = engagement_logs.student_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

-- Teachers can update engagement logs
CREATE POLICY "Teachers can update engagement"
ON engagement_logs FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM students
        JOIN teachers ON students.teacher_id = teachers.id
        WHERE students.id = engagement_logs.student_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

-- Teachers can delete engagement logs
CREATE POLICY "Teachers can delete engagement"
ON engagement_logs FOR DELETE
USING (
    EXISTS (
        SELECT 1 FROM students
        JOIN teachers ON students.teacher_id = teachers.id
        WHERE students.id = engagement_logs.student_id
        AND teachers.id::TEXT = auth.uid()::TEXT
    )
);

-- ============================================================================
-- SAMPLE DATA (FOR TESTING - OPTIONAL)
-- ============================================================================
-- Uncomment to insert sample data for testing

/*
-- Insert sample teachers
INSERT INTO teachers (id, name, email, subject) VALUES
(uuid_generate_v4(), 'Dr. Sarah Johnson', 'sarah.johnson@school.com', 'Mathematics'),
(uuid_generate_v4(), 'Prof. Michael Chen', 'michael.chen@school.com', 'Science'),
(uuid_generate_v4(), 'Mrs. Emily Davis', 'emily.davis@school.com', 'English');

-- Insert sample students (replace teacher_id with actual IDs from above)
INSERT INTO students (name, class, roll_number, teacher_id) VALUES
('Alice Williams', '10-A', '001', (SELECT id FROM teachers WHERE email = 'sarah.johnson@school.com')),
('Bob Martinez', '10-A', '002', (SELECT id FROM teachers WHERE email = 'sarah.johnson@school.com')),
('Carol Anderson', '10-A', '003', (SELECT id FROM teachers WHERE email = 'sarah.johnson@school.com'));

-- Insert sample attendance
INSERT INTO attendance (student_id, date, status) VALUES
((SELECT id FROM students WHERE roll_number = '001'), CURRENT_DATE, 'present'),
((SELECT id FROM students WHERE roll_number = '002'), CURRENT_DATE, 'late'),
((SELECT id FROM students WHERE roll_number = '003'), CURRENT_DATE, 'present');

-- Insert sample assessments
INSERT INTO assessments (student_id, subject, score, max_score, assessment_type) VALUES
((SELECT id FROM students WHERE roll_number = '001'), 'Mathematics', 85, 100, 'test'),
((SELECT id FROM students WHERE roll_number = '002'), 'Mathematics', 78, 100, 'test'),
((SELECT id FROM students WHERE roll_number = '003'), 'Mathematics', 92, 100, 'test');

-- Insert sample engagement logs
INSERT INTO engagement_logs (student_id, voice_tone_score, question_frequency, participation_score, behavioral_score) VALUES
((SELECT id FROM students WHERE roll_number = '001'), 7.5, 5, 8.0, 9.0),
((SELECT id FROM students WHERE roll_number = '002'), 6.0, 3, 6.5, 7.5),
((SELECT id FROM students WHERE roll_number = '003'), 9.0, 8, 9.5, 9.5);
*/

-- ============================================================================
-- COMPLETION MESSAGE
-- ============================================================================

DO $$
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE 'EduPilot AI Database Schema Created!';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Tables created:';
    RAISE NOTICE '  ✓ teachers';
    RAISE NOTICE '  ✓ students';
    RAISE NOTICE '  ✓ attendance';
    RAISE NOTICE '  ✓ assessments';
    RAISE NOTICE '  ✓ engagement_logs';
    RAISE NOTICE '';
    RAISE NOTICE 'Features enabled:';
    RAISE NOTICE '  ✓ UUID primary keys';
    RAISE NOTICE '  ✓ Foreign key relationships';
    RAISE NOTICE '  ✓ Comprehensive indexing';
    RAISE NOTICE '  ✓ Row Level Security (RLS)';
    RAISE NOTICE '  ✓ Automatic timestamps';
    RAISE NOTICE '  ✓ Helper functions';
    RAISE NOTICE '  ✓ Performance views';
    RAISE NOTICE '';
    RAISE NOTICE 'Ready to use! 🚀';
    RAISE NOTICE '========================================';
END $$;
