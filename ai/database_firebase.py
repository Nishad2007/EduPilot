"""
Firebase Firestore Database Adapter for ML Training
Replaces Supabase with Firebase Firestore
"""
import os
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
import pandas as pd
from dotenv import load_dotenv

# Firebase Admin SDK
try:
    import firebase_admin
    from firebase_admin import credentials, firestore
except ImportError:
    print("WARNING: firebase-admin not installed. Run: pip install firebase-admin")
    firebase_admin = None

load_dotenv()


class FirebaseMLDatabase:
    """Firebase Firestore adapter for ML data operations"""
    
    def __init__(self):
        self.db = None
        self._initialize_firebase()
    
    def _initialize_firebase(self):
        """Initialize Firebase Admin SDK"""
        if not firebase_admin:
            raise ImportError("firebase-admin package required. Install: pip install firebase-admin")
        
        # Check if already initialized
        if not firebase_admin._apps:
            # Method 1: Use service account JSON file
            cred_path = os.getenv('FIREBASE_SERVICE_ACCOUNT_PATH')
            
            if cred_path and os.path.exists(cred_path):
                cred = credentials.Certificate(cred_path)
                firebase_admin.initialize_app(cred)
            else:
                # Method 2: Use application default credentials
                firebase_admin.initialize_app()
        
        self.db = firestore.client()
        print("✓ Firebase Firestore connected")
    
    def get_training_data(self, limit: int = None) -> pd.DataFrame:
        """
        Fetch and prepare training data from Firebase Firestore
        
        Returns:
            DataFrame with student features and performance data
        """
        print("📥 Fetching training data from Firebase Firestore...")
        
        # Get all students
        students_ref = self.db.collection('students')
        if limit:
            students_docs = students_ref.limit(limit).stream()
        else:
            students_docs = students_ref.stream()
        
        students = [{'id': doc.id, **doc.to_dict()} for doc in students_docs]
        print(f"   Found {len(students)} students")
        
        if not students:
            raise ValueError("No students found in database. Add student data first.")
        
        # Prepare training dataset
        training_data = []
        
        for student in students:
            student_id = student['id']
            
            # Get student metrics
            metrics = self._get_student_metrics(student_id)
            
            if metrics and metrics.get('has_sufficient_data'):
                training_data.append(metrics)
        
        df = pd.DataFrame(training_data)
        print(f"✓ Prepared {len(df)} student records for training")
        
        return df
    
    def _get_student_metrics(self, student_id: str) -> Optional[Dict[str, Any]]:
        """Calculate comprehensive metrics for a student"""
        try:
            # Get attendance records (last 30 days)
            attendance = self._get_attendance(student_id, days=30)
            
            # Get assessment results
            assessments = self._get_assessments(student_id)
            
            # Get engagement metrics
            engagement = self._get_engagement(student_id)
            
            # Get learning gaps
            gaps = self._get_learning_gaps(student_id)
            
            # Calculate features
            if not assessments or len(assessments) < 3:
                return None  # Insufficient data
            
            metrics = {
                'student_id': student_id,
                'has_sufficient_data': True,
                
                # Attendance features
                'attendance_rate': attendance.get('rate', 0),
                'days_absent': attendance.get('absent_days', 0),
                'days_present': attendance.get('present_days', 0),
                
                # Assessment features
                'avg_score': assessments.get('avg_score', 0),
                'min_score': assessments.get('min_score', 0),
                'max_score': assessments.get('max_score', 0),
                'score_std': assessments.get('std_score', 0),
                'score_trend': assessments.get('trend', 0),
                'assessment_count': assessments.get('count', 0),
                
                # Engagement features
                'participation_score': engagement.get('participation', 0),
                'assignment_completion_rate': engagement.get('completion_rate', 0),
                'class_interaction': engagement.get('interaction', 0),
                
                # Learning gap features
                'identified_gaps_count': gaps.get('count', 0),
                'gap_severity_avg': gaps.get('severity_avg', 0),
                
                # Time-based features
                'days_since_last_assessment': assessments.get('days_since_last', 0),
                'submission_timeliness': assessments.get('timeliness', 0),
            }
            
            return metrics
            
        except Exception as e:
            print(f"Error getting metrics for student {student_id}: {e}")
            return None
    
    def _get_attendance(self, student_id: str, days: int = 30) -> Dict:
        """Get attendance statistics"""
        cutoff_date = datetime.now() - timedelta(days=days)
        
        attendance_ref = self.db.collection('attendance')
        records = attendance_ref.where('student_id', '==', student_id).stream()
        
        present = 0
        absent = 0
        
        for record in records:
            data = record.to_dict()
            record_date = data.get('date')
            
            # Convert Firestore timestamp to datetime
            if hasattr(record_date, 'timestamp'):
                record_date = datetime.fromtimestamp(record_date.timestamp())
            
            if record_date and record_date >= cutoff_date:
                if data.get('status') == 'present':
                    present += 1
                elif data.get('status') == 'absent':
                    absent += 1
        
        total = present + absent
        rate = (present / total * 100) if total > 0 else 0
        
        return {
            'rate': rate,
            'present_days': present,
            'absent_days': absent,
            'total_days': total
        }
    
    def _get_assessments(self, student_id: str) -> Dict:
        """Get assessment statistics"""
        results_ref = self.db.collection('assessment_results')
        results = results_ref.where('student_id', '==', student_id)\
                             .order_by('submitted_at', direction=firestore.Query.DESCENDING)\
                             .stream()
        
        scores = []
        timestamps = []
        on_time = 0
        late = 0
        
        for result in results:
            data = result.to_dict()
            score = data.get('score')
            submitted_at = data.get('submitted_at')
            
            if score is not None:
                scores.append(score)
            
            if submitted_at:
                timestamps.append(submitted_at)
            
            # Check timeliness
            if data.get('submitted_on_time'):
                on_time += 1
            else:
                late += 1
        
        if not scores:
            return {}
        
        # Calculate trend (recent vs older scores)
        recent_avg = sum(scores[:3]) / min(3, len(scores))
        older_avg = sum(scores[3:6]) / max(1, len(scores[3:6])) if len(scores) > 3 else recent_avg
        trend = recent_avg - older_avg
        
        # Days since last assessment
        days_since = 0
        if timestamps:
            latest = timestamps[0]
            if hasattr(latest, 'timestamp'):
                latest = datetime.fromtimestamp(latest.timestamp())
                days_since = (datetime.now() - latest).days
        
        return {
            'avg_score': sum(scores) / len(scores),
            'min_score': min(scores),
            'max_score': max(scores),
            'std_score': pd.Series(scores).std(),
            'trend': trend,
            'count': len(scores),
            'days_since_last': days_since,
            'timeliness': (on_time / (on_time + late) * 100) if (on_time + late) > 0 else 0
        }
    
    def _get_engagement(self, student_id: str) -> Dict:
        """Get engagement metrics"""
        engagement_ref = self.db.collection('engagement_metrics')
        records = engagement_ref.where('student_id', '==', student_id).stream()
        
        participation = []
        completion = []
        interaction = []
        
        for record in records:
            data = record.to_dict()
            if data.get('participation_score'):
                participation.append(data['participation_score'])
            if data.get('completion_rate'):
                completion.append(data['completion_rate'])
            if data.get('interaction_score'):
                interaction.append(data['interaction_score'])
        
        return {
            'participation': sum(participation) / len(participation) if participation else 0,
            'completion_rate': sum(completion) / len(completion) if completion else 0,
            'interaction': sum(interaction) / len(interaction) if interaction else 0,
        }
    
    def _get_learning_gaps(self, student_id: str) -> Dict:
        """Get learning gap statistics"""
        gaps_ref = self.db.collection('learning_gaps')
        gaps = gaps_ref.where('student_id', '==', student_id).stream()
        
        count = 0
        severities = []
        
        for gap in gaps:
            data = gap.to_dict()
            count += 1
            if data.get('severity'):
                severities.append(data['severity'])
        
        return {
            'count': count,
            'severity_avg': sum(severities) / len(severities) if severities else 0
        }
    
    def save_predictions(self, student_id: str, predictions: Dict[str, Any]) -> str:
        """Save ML predictions to Firestore"""
        doc_ref = self.db.collection('student_ai_analytics').document()
        
        data = {
            'student_id': student_id,
            'predicted_score': predictions.get('predicted_score'),
            'risk_level': predictions.get('risk_level'),
            'engagement_index': predictions.get('engagement_index'),
            'performance_trend': predictions.get('trend'),
            'weak_topics': predictions.get('weak_topics', []),
            'recommendations': predictions.get('recommendations', []),
            'confidence_score': predictions.get('confidence'),
            'model_version': predictions.get('model_version'),
            'generated_at': firestore.SERVER_TIMESTAMP,
            'created_at': firestore.SERVER_TIMESTAMP,
        }
        
        doc_ref.set(data)
        return doc_ref.id
    
    def get_latest_analytics(self, student_id: str) -> Optional[Dict]:
        """Get latest analytics for a student"""
        analytics_ref = self.db.collection('student_ai_analytics')
        results = analytics_ref.where('student_id', '==', student_id)\
                              .order_by('generated_at', direction=firestore.Query.DESCENDING)\
                              .limit(1)\
                              .stream()
        
        for doc in results:
            return {'id': doc.id, **doc.to_dict()}
        
        return None


# Singleton instance
_db_instance = None

from ai.database import MLDatabase

def get_db():
    return MLDatabase()