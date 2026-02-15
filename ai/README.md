# ML Analytics Engine

Full-stack Machine Learning system integrated into EduPilot web application.

## 🎯 Overview

This ML system provides:
- **Performance Prediction**: Predicts future student scores
- **Risk Classification**: Identifies at-risk students (Low/Medium/High)
- **Learning Pattern Clustering**: Groups students by learning behaviors
- **AI Recommendations**: Generates personalized intervention strategies

## 📁 Project Structure

```
ai/
├── config.py                    # Central configuration
├── database.py                  # Supabase database client
├── requirements.txt             # Python dependencies
│
├── models/
│   ├── performance_predictor.py # Gradient Boosting Regressor
│   ├── risk_classifier.py       # Random Forest Classifier
│   └── pattern_clustering.py    # K-Means Clustering
│
├── utils/
│   └── feature_engineering.py   # Feature extraction & transformation
│
├── training/
│   ├── trainer.py              # Model training orchestrator
│   └── retrain_scheduler.py    # Automated retraining system
│
└── services/
    ├── prediction_service.py   # ML prediction service with caching
    └── api.py                  # FastAPI microservice
```

## 🚀 Setup & Installation

### 1. Install Dependencies

```bash
cd ai
pip install -r requirements.txt
```

### 2. Environment Variables

Add to `.env` file:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# ML API Configuration (optional)
ML_API_HOST=0.0.0.0
ML_API_PORT=8001
ML_API_WORKERS=4
ML_AUTO_RETRAIN=true
ML_MODEL_VERSION=1.0.0
```

### 3. Database Setup

Run the SQL schema to create the analytics table:

```bash
psql -h your-db-host -U postgres -d your-db-name -f ../supabase/student_ai_analytics_schema.sql
```

Or run in Supabase SQL Editor:
```sql
-- See: supabase/student_ai_analytics_schema.sql
```

## 📊 Training Models

### Initial Training

Train models with historical data:

```bash
cd ai
python training/trainer.py
```

This will:
1. Fetch all historical student data from database
2. Extract 25+ features per student
3. Train 3 ML models
4. Save models to `ai/models/saved/`
5. Store training metrics

**Minimum Requirements:**
- At least 50 student records with data
- Students should have attendance, assessments, and engagement data

### Model Files Created

After training, these files are generated:

```
ai/models/saved/
├── performance_predictor.joblib  # Performance prediction model
├── risk_classifier.joblib        # Risk classification model
├── pattern_clustering.joblib     # Clustering model
├── feature_scaler.joblib         # Feature standardization
├── model_metadata.json          # Model performance metrics
└── training_history.json        # Training session logs
```

## 🔄 Automated Retraining

### Schedule-based Retraining

Run the scheduler as a background service:

```bash
cd ai
python training/retrain_scheduler.py
```

This runs continuously and retrains models:
- Every Sunday at 2:00 AM
- When 100+ new student records are added
- When models are >30 days old

### Manual Retraining

Trigger immediate retraining:

```bash
cd ai
python training/retrain_scheduler.py --now
```

Or via API (from Next.js admin panel):
```
POST /api/ai/ml/retrain
```

## 🌐 Running the ML API Service

Start the FastAPI microservice:

```bash
cd ai/services
python api.py
```

This starts the ML API on `http://localhost:8001`

**Available Endpoints:**

- `GET /` - Health check
- `POST /api/ai/predict/{student_id}` - Generate analytics for student
- `POST /api/ai/predict/class/{class_id}` - Generate for entire class
- `GET /api/ai/analytics/{student_id}` - Retrieve saved analytics
- `POST /api/ai/retrain` - Trigger model retraining
- `GET /api/ai/model/info` - Get model metadata
- `GET /api/ai/metrics` - Get system metrics

## 🎨 Frontend Integration

### Using ML Analytics in React Components

```tsx
import { MLAnalyticsCard } from '@/components/dashboard/MLAnalyticsCard'

export default function StudentPage({ studentId }) {
  return (
    <div>
      <MLAnalyticsCard studentId={studentId} autoLoad={true} />
    </div>
  )
}
```

### Custom Hook

```tsx
import { useMLAnalytics } from '@/lib/hooks/useMLAnalytics'

function MyComponent({ studentId }) {
  const { analytics, loading, generateAnalytics } = useMLAnalytics(studentId)
  
  if (loading) return <div>Loading...</div>
  
  return (
    <div>
      <p>Predicted Score: {analytics.predicted_score}</p>
      <p>Risk Level: {analytics.risk_level}</p>
      <button onClick={generateAnalytics}>Refresh</button>
    </div>
  )
}
```

### Class Analytics Dashboard

```tsx
import { ClassMLAnalyticsDashboard } from '@/components/dashboard/ClassMLAnalyticsDashboard'

<ClassMLAnalyticsDashboard classId={classId} />
```

## 🔄 Auto-Trigger Workflow

ML analytics are automatically generated when:

✅ **Attendance is recorded** → Triggers analytics for affected students
✅ **Assessment is submitted** → Immediate analytics update
✅ **Engagement metrics recorded** → Background analytics generation

This happens automatically via:
```typescript
import { triggerMLAnalytics } from '@/lib/ml/auto-trigger'

// After saving data
triggerMLAnalytics(studentId)
```

## 📈 Features Extracted

The system extracts 25+ features per student:

**Attendance Features (6)**
- attendance_rate
- days_present/absent/late
- attendance_trend
- consecutive_absences

**Performance Features (8)**
- avg_score, recent_avg_score
- score_trend, score_variance
- completion_rate
- num_assessments
- best_score, worst_score

**Engagement Features (5)**
- avg_participation
- avg_completion_rate
- avg_interaction
- engagement_trend
- engagement_consistency

**Learning Gaps Features (5)**
- num_learning_gaps
- high/medium/low_severity_gaps
- gap_severity_score

**Temporal Features (2)**
- days_since_last_activity
- activity_frequency

## 🎯 Model Performance

After training, you'll see metrics like:

```
Performance Predictor:
  - Test R² Score: 0.85
  - MAE: 5.2
  - RMSE: 7.1

Risk Classifier:
  - Test Accuracy: 0.89
  - Precision/Recall: 0.87/0.88

Pattern Clustering:
  - 4 clusters identified
  - Inertia: 142.3
```

## 🔧 Admin Control Panel

Access at: `/dashboard/admin/ml-control`

Features:
- View system status and metrics
- Monitor prediction statistics
- Trigger manual retraining
- View risk distribution
- Check model performance

## 📊 Prediction Output

Each prediction generates:

```json
{
  "predicted_score": 85.3,
  "performance_category": "good",
  "risk_level": "low",
  "risk_factors": [],
  "engagement_index": 82.5,
  "trend": "improving",
  "weak_topics": ["Algebra", "Geometry"],
  "recommendations": [
    {
      "type": "enrichment",
      "title": "Provide Advanced Challenges",
      "description": "...",
      "priority": "low",
      "confidence": 0.92
    }
  ],
  "confidence_score": 0.87,
  "model_version": "1.0.0"
}
```

## 🐛 Troubleshooting

### Models Not Loading

```bash
# Check if models exist
ls -la ai/models/saved/

# If not, train them
cd ai
python training/trainer.py
```

### Insufficient Training Data

Error: `Insufficient training data. Need at least 50 samples`

**Solution:** Add more student data or reduce `MIN_TRAINING_SAMPLES` in `config.py`

### ML API Not Connecting

Check `ML_API_URL` in `.env`:
```env
ML_API_URL=http://localhost:8001
```

Ensure FastAPI service is running:
```bash
cd ai/services
python api.py
```

## 🔐 Security & Privacy

- All predictions use **anonymized data**
- No PII sent to external ML models
- Row-level security on analytics table
- Teachers can only access their students' analytics

## 📦 Deployment

### Production Deployment

1. **Database**: Run schema migrations
2. **ML Service**: Deploy as separate microservice
3. **Environment**: Set production env vars
4. **Training**: Run initial training with production data
5. **Scheduler**: Set up cron job for retraining

### Docker Deployment (Optional)

```dockerfile
FROM python:3.10-slim
WORKDIR /app
COPY ai/ .
RUN pip install -r requirements.txt
CMD ["python", "services/api.py"]
```

## 📚 Further Documentation

- **Feature Engineering**: See `ai/utils/feature_engineering.py`
- **Model Details**: See individual model files in `ai/models/`
- **API Schema**: Visit `http://localhost:8001/docs` (FastAPI auto-docs)
- **Database Schema**: See `supabase/student_ai_analytics_schema.sql`

## 🎓 Next Steps

1. ✅ Train initial models
2. ✅ Start ML API service
3. ✅ Access admin panel
4. ✅ Generate predictions for students
5. ✅ Set up automated retraining
6. ✅ Monitor system metrics

---

**Version**: 1.0.0  
**Last Updated**: 2026-02-15
