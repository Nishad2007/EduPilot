"""
CSV/JSON Data Loader for Offline ML Training
Use this when you want to train from exported files instead of live database
"""
import pandas as pd
import json
from typing import Dict, Any, Optional
from pathlib import Path


class CSVMLDatabase:
    """Load training data from CSV or JSON files"""
    
    def __init__(self, data_dir: str = 'ai/training_data'):
        self.data_dir = Path(data_dir)
        self.data_dir.mkdir(exist_ok=True)
        print(f"📁 Data directory: {self.data_dir}")
    
    def get_training_data(self, limit: int = None) -> pd.DataFrame:
        """
        Load training data from CSV or JSON files
        
        Expected file structure:
        - training_data/students.csv
        - training_data/attendance.csv
        - training_data/assessments.csv
        - training_data/engagement.csv
        
        OR single consolidated file:
        - training_data/training_dataset.csv
        """
        print("📥 Loading training data from files...")
        
        # Try consolidated file first
        consolidated_file = self.data_dir / 'training_dataset.csv'
        if consolidated_file.exists():
            df = pd.read_csv(consolidated_file)
            print(f"✓ Loaded {len(df)} records from {consolidated_file}")
            
            if limit:
                df = df.head(limit)
            
            return df
        
        # Otherwise, load and merge individual files
        return self._load_and_merge_files(limit)
    
    def _load_and_merge_files(self, limit: int = None) -> pd.DataFrame:
        """Load individual CSV files and merge them"""
        
        # Load students
        students_file = self.data_dir / 'students.csv'
        if not students_file.exists():
            raise FileNotFoundError(
                f"No training data found! Create one of:\n"
                f"  - {self.data_dir}/training_dataset.csv (consolidated)\n"
                f"  - {self.data_dir}/students.csv + attendance.csv + assessments.csv"
            )
        
        students = pd.read_csv(students_file)
        print(f"   Loaded {len(students)} students")
        
        # Load attendance
        attendance_file = self.data_dir / 'attendance.csv'
        if attendance_file.exists():
            attendance = pd.read_csv(attendance_file)
            attendance_agg = self._aggregate_attendance(attendance)
            students = students.merge(attendance_agg, on='student_id', how='left')
            print(f"   Merged attendance data")
        
        # Load assessments
        assessments_file = self.data_dir / 'assessments.csv'
        if assessments_file.exists():
            assessments = pd.read_csv(assessments_file)
            assessments_agg = self._aggregate_assessments(assessments)
            students = students.merge(assessments_agg, on='student_id', how='left')
            print(f"   Merged assessment data")
        
        # Load engagement
        engagement_file = self.data_dir / 'engagement.csv'
        if engagement_file.exists():
            engagement = pd.read_csv(engagement_file)
            engagement_agg = self._aggregate_engagement(engagement)
            students = students.merge(engagement_agg, on='student_id', how='left')
            print(f"   Merged engagement data")
        
        # Fill missing values
        students = students.fillna(0)
        
        if limit:
            students = students.head(limit)
        
        print(f"✓ Prepared {len(students)} student records")
        return students
    
    def _aggregate_attendance(self, df: pd.DataFrame) -> pd.DataFrame:
        """Aggregate attendance by student"""
        agg = df.groupby('student_id').agg({
            'status': lambda x: (x == 'present').sum() / len(x) * 100  # attendance rate
        }).rename(columns={'status': 'attendance_rate'})
        
        agg['days_present'] = df[df['status'] == 'present'].groupby('student_id').size()
        agg['days_absent'] = df[df['status'] == 'absent'].groupby('student_id').size()
        
        return agg.fillna(0).reset_index()
    
    def _aggregate_assessments(self, df: pd.DataFrame) -> pd.DataFrame:
        """Aggregate assessments by student"""
        agg = df.groupby('student_id').agg({
            'score': ['mean', 'min', 'max', 'std', 'count']
        })
        
        agg.columns = ['avg_score', 'min_score', 'max_score', 'score_std', 'assessment_count']
        
        # Calculate trend (recent vs old)
        def calc_trend(group):
            scores = group['score'].values
            if len(scores) < 3:
                return 0
            recent = scores[:3].mean()
            older = scores[3:6].mean() if len(scores) > 3 else recent
            return recent - older
        
        agg['score_trend'] = df.groupby('student_id').apply(calc_trend)
        
        return agg.fillna(0).reset_index()
    
    def _aggregate_engagement(self, df: pd.DataFrame) -> pd.DataFrame:
        """Aggregate engagement by student"""
        agg = df.groupby('student_id').agg({
            'participation_score': 'mean',
            'completion_rate': 'mean',
            'interaction_score': 'mean'
        }).rename(columns={
            'participation_score': 'participation_score',
            'completion_rate': 'assignment_completion_rate',
            'interaction_score': 'class_interaction'
        })
        
        return agg.fillna(0).reset_index()
    
    def save_predictions(self, student_id: str, predictions: Dict[str, Any]) -> str:
        """Save predictions to JSON file"""
        output_file = self.data_dir / 'predictions.json'
        
        # Load existing predictions
        if output_file.exists():
            with open(output_file, 'r') as f:
                all_predictions = json.load(f)
        else:
            all_predictions = []
        
        # Add new prediction
        prediction_record = {
            'student_id': student_id,
            'timestamp': pd.Timestamp.now().isoformat(),
            **predictions
        }
        all_predictions.append(prediction_record)
        
        # Save
        with open(output_file, 'w') as f:
            json.dump(all_predictions, f, indent=2)
        
        print(f"✓ Saved prediction to {output_file}")
        return str(output_file)


def get_db() -> CSVMLDatabase:
    """Get CSV database instance"""
    return CSVMLDatabase()
