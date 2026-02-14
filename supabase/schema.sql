-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Teachers table
CREATE TABLE IF NOT EXISTS teachers (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Classes table
CREATE TABLE IF NOT EXISTS classes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    subject TEXT NOT NULL,
    grade_level TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Students table
CREATE TABLE IF NOT EXISTS students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Attendance table
CREATE TABLE IF NOT EXISTS attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE(student_id, class_id, date)
);

-- Assessments table
CREATE TABLE IF NOT EXISTS assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    topic TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    questions JSONB NOT NULL,
    total_points INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Assessment results table
CREATE TABLE IF NOT EXISTS assessment_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    score NUMERIC(5,2) NOT NULL,
    answers JSONB NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE(assessment_id, student_id)
);

-- Learning gaps table
CREATE TABLE IF NOT EXISTS learning_gaps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    topic TEXT NOT NULL,
    description TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high')),
    detected_at TIMESTAMP WITH TIME ZONE NOT NULL,
    resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Engagement metrics table
CREATE TABLE IF NOT EXISTS engagement_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    participation_score NUMERIC(3,2) NOT NULL CHECK (participation_score >= 0 AND participation_score <= 1),
    assignment_completion_rate NUMERIC(3,2) NOT NULL CHECK (assignment_completion_rate >= 0 AND assignment_completion_rate <= 1),
    class_interaction NUMERIC(3,2) NOT NULL CHECK (class_interaction >= 0 AND class_interaction <= 1),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE(student_id, class_id, date)
);

-- Recommendations table
CREATE TABLE IF NOT EXISTS recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('pedagogical', 'intervention', 'enrichment')),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'dismissed')),
    generated_by_ai BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_classes_teacher_id ON classes(teacher_id);
CREATE INDEX IF NOT EXISTS idx_students_class_id ON students(class_id);
CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_class_id ON attendance(class_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);
CREATE INDEX IF NOT EXISTS idx_assessments_class_id ON assessments(class_id);
CREATE INDEX IF NOT EXISTS idx_assessments_teacher_id ON assessments(teacher_id);
CREATE INDEX IF NOT EXISTS idx_assessment_results_assessment_id ON assessment_results(assessment_id);
CREATE INDEX IF NOT EXISTS idx_assessment_results_student_id ON assessment_results(student_id);
CREATE INDEX IF NOT EXISTS idx_learning_gaps_student_id ON learning_gaps(student_id);
CREATE INDEX IF NOT EXISTS idx_learning_gaps_class_id ON learning_gaps(class_id);
CREATE INDEX IF NOT EXISTS idx_engagement_metrics_student_id ON engagement_metrics(student_id);
CREATE INDEX IF NOT EXISTS idx_engagement_metrics_class_id ON engagement_metrics(class_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_class_id ON recommendations(class_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_teacher_id ON recommendations(teacher_id);

-- Enable Row Level Security
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_gaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE engagement_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for teachers
CREATE POLICY "Teachers can view their own profile"
    ON teachers FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Teachers can update their own profile"
    ON teachers FOR UPDATE
    USING (auth.uid() = id);

-- RLS Policies for classes
CREATE POLICY "Teachers can view their own classes"
    ON classes FOR SELECT
    USING (auth.uid() = teacher_id);

CREATE POLICY "Teachers can insert their own classes"
    ON classes FOR INSERT
    WITH CHECK (auth.uid() = teacher_id);

CREATE POLICY "Teachers can update their own classes"
    ON classes FOR UPDATE
    USING (auth.uid() = teacher_id);

CREATE POLICY "Teachers can delete their own classes"
    ON classes FOR DELETE
    USING (auth.uid() = teacher_id);

-- RLS Policies for students
CREATE POLICY "Teachers can view students in their classes"
    ON students FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM classes
            WHERE classes.id = students.class_id
            AND classes.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can insert students in their classes"
    ON students FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM classes
            WHERE classes.id = students.class_id
            AND classes.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can update students in their classes"
    ON students FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM classes
            WHERE classes.id = students.class_id
            AND classes.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can delete students in their classes"
    ON students FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM classes
            WHERE classes.id = students.class_id
            AND classes.teacher_id = auth.uid()
        )
    );

-- RLS Policies for attendance
CREATE POLICY "Teachers can view attendance for their classes"
    ON attendance FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM classes
            WHERE classes.id = attendance.class_id
            AND classes.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can insert attendance for their classes"
    ON attendance FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM classes
            WHERE classes.id = attendance.class_id
            AND classes.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can update attendance for their classes"
    ON attendance FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM classes
            WHERE classes.id = attendance.class_id
            AND classes.teacher_id = auth.uid()
        )
    );

-- RLS Policies for assessments
CREATE POLICY "Teachers can view their own assessments"
    ON assessments FOR SELECT
    USING (auth.uid() = teacher_id);

CREATE POLICY "Teachers can insert their own assessments"
    ON assessments FOR INSERT
    WITH CHECK (auth.uid() = teacher_id);

CREATE POLICY "Teachers can update their own assessments"
    ON assessments FOR UPDATE
    USING (auth.uid() = teacher_id);

CREATE POLICY "Teachers can delete their own assessments"
    ON assessments FOR DELETE
    USING (auth.uid() = teacher_id);

-- RLS Policies for assessment results
CREATE POLICY "Teachers can view results for their assessments"
    ON assessment_results FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM assessments
            WHERE assessments.id = assessment_results.assessment_id
            AND assessments.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can insert results for their assessments"
    ON assessment_results FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM assessments
            WHERE assessments.id = assessment_results.assessment_id
            AND assessments.teacher_id = auth.uid()
        )
    );

-- RLS Policies for learning gaps
CREATE POLICY "Teachers can view learning gaps for their classes"
    ON learning_gaps FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM classes
            WHERE classes.id = learning_gaps.class_id
            AND classes.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can insert learning gaps for their classes"
    ON learning_gaps FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM classes
            WHERE classes.id = learning_gaps.class_id
            AND classes.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can update learning gaps for their classes"
    ON learning_gaps FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM classes
            WHERE classes.id = learning_gaps.class_id
            AND classes.teacher_id = auth.uid()
        )
    );

-- RLS Policies for engagement metrics
CREATE POLICY "Teachers can view engagement metrics for their classes"
    ON engagement_metrics FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM classes
            WHERE classes.id = engagement_metrics.class_id
            AND classes.teacher_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can insert engagement metrics for their classes"
    ON engagement_metrics FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM classes
            WHERE classes.id = engagement_metrics.class_id
            AND classes.teacher_id = auth.uid()
        )
    );

-- RLS Policies for recommendations
CREATE POLICY "Teachers can view their own recommendations"
    ON recommendations FOR SELECT
    USING (auth.uid() = teacher_id);

CREATE POLICY "Teachers can insert their own recommendations"
    ON recommendations FOR INSERT
    WITH CHECK (auth.uid() = teacher_id);

CREATE POLICY "Teachers can update their own recommendations"
    ON recommendations FOR UPDATE
    USING (auth.uid() = teacher_id);

CREATE POLICY "Teachers can delete their own recommendations"
    ON recommendations FOR DELETE
    USING (auth.uid() = teacher_id);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_teachers_updated_at BEFORE UPDATE ON teachers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_classes_updated_at BEFORE UPDATE ON classes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assessments_updated_at BEFORE UPDATE ON assessments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_gaps_updated_at BEFORE UPDATE ON learning_gaps
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_recommendations_updated_at BEFORE UPDATE ON recommendations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to create teacher profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.teachers (id, email, full_name)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'Teacher')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create teacher profile on signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
