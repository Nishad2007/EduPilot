# Training Data Directory

This directory stores training data for the ML models.

## File Formats

### Option 1: Consolidated Dataset (Recommended)
Place a single CSV file with all features:
- `training_dataset.csv`

Required columns:
- `student_id` - Unique student identifier
- `attendance_rate` - Percentage (0-100)
- `days_present` - Count
- `days_absent` - Count
- `avg_score` - Average assessment score
- `min_score` - Minimum score
- `max_score` - Maximum score
- `score_std` - Standard deviation
- `score_trend` - Recent vs old performance
- `assessment_count` - Number of assessments
- `participation_score` - Engagement metric
- `assignment_completion_rate` - Percentage
- `class_interaction` - Interaction score
- `identified_gaps_count` - Learning gaps
- `gap_severity_avg` - Gap severity
- `days_since_last_assessment` - Recency
- `submission_timeliness` - On-time percentage

### Option 2: Individual Files
Place separate CSV files:
- `students.csv`
- `attendance.csv`
- `assessments.csv`
- `engagement.csv`

## How to Generate Data

### From Firebase:
```bash
python3 ai/scripts/export_firebase_data.py
```

### Generate Sample Data:
```bash
python3 ai/scripts/create_sample_data.py --students 100
```

### Manual CSV Upload:
1. Export data from your current system
2. Format as CSV with required columns
3. Place in this directory as `training_dataset.csv`

## Data Quality

- Minimum 50 students recommended
- Each student should have 5+ assessments
- Recent data (last 6 months) preferred
- No missing student_id values
- Numeric fields should be 0-100 range where applicable
