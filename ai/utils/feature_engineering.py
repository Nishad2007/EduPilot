"""
Feature Engineering Module
Transforms raw student data into ML-ready features
"""
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Any
from ai.config import ATTENDANCE_WINDOW_DAYS, PERFORMANCE_HISTORY_LIMIT, ENGAGEMENT_WINDOW_DAYS

class FeatureEngineer:
    """Transform raw student data into features for ML models"""
    
    def __init__(self):
        self.feature_names = []
    
    def extract_features(self, student_data: Dict[str, Any]) -> Dict[str, float]:
        """
        Extract comprehensive features from student data
        Returns a dictionary of numerical features
        """
        features = {}
        
        # Student basic info
        student = student_data.get('student', {})
        class_info = student.get('classes', {})
        
        # Attendance features
        attendance_data = student_data.get('attendance', [])
        features.update(self._extract_attendance_features(attendance_data))
        
        # Assessment/Performance features
        assessment_data = student_data.get('assessments', [])
        features.update(self._extract_performance_features(assessment_data))
        
        # Engagement features
        engagement_data = student_data.get('engagement', [])
        features.update(self._extract_engagement_features(engagement_data))
        
        # Learning gaps features
        gaps_data = student_data.get('learning_gaps', [])
        features.update(self._extract_learning_gap_features(gaps_data))
        
        # Temporal features
        features.update(self._extract_temporal_features(
            attendance_data, assessment_data, engagement_data
        ))
        
        # Store feature names for later use
        self.feature_names = list(features.keys())
        
        return features
    
    def _extract_attendance_features(self, attendance: List[Dict]) -> Dict[str, float]:
        """Extract attendance-related features"""
        if not attendance:
            return {
                'attendance_rate': 0.0,
                'days_present': 0.0,
                'days_absent': 0.0,
                'days_late': 0.0,
                'attendance_trend': 0.0,
                'consecutive_absences': 0.0,
            }
        
        df = pd.DataFrame(attendance)
        total_days = len(df)
        
        # Basic counts
        present_count = len(df[df['status'] == 'present'])
        absent_count = len(df[df['status'] == 'absent'])
        late_count = len(df[df['status'] == 'late'])
        
        # Attendance rate
        attendance_rate = present_count / total_days if total_days > 0 else 0
        
        # Trend (recent vs older)
        if total_days >= 10:
            recent_rate = len(df.tail(5)[df.tail(5)['status'] == 'present']) / 5
            older_rate = len(df.head(5)[df.head(5)['status'] == 'present']) / 5
            trend = recent_rate - older_rate
        else:
            trend = 0
        
        # Consecutive absences (current streak)
        consecutive = 0
        for record in reversed(attendance):
            if record['status'] == 'absent':
                consecutive += 1
            else:
                break
        
        return {
            'attendance_rate': attendance_rate,
            'days_present': present_count,
            'days_absent': absent_count,
            'days_late': late_count,
            'attendance_trend': trend,
            'consecutive_absences': consecutive,
        }
    
    def _extract_performance_features(self, assessments: List[Dict]) -> Dict[str, float]:
        """Extract performance/assessment features"""
        if not assessments:
            return {
                'avg_score': 0.0,
                'recent_avg_score': 0.0,
                'score_trend': 0.0,
                'score_variance': 0.0,
                'completion_rate': 0.0,
                'num_assessments': 0.0,
                'best_score': 0.0,
                'worst_score': 0.0,
            }
        
        # Extract scores (normalize to 0-100)
        scores = []
        for assessment in assessments:
            score = assessment.get('score', 0)
            total_points = assessment.get('assessments', {}).get('total_points', 100)
            normalized_score = (score / total_points * 100) if total_points > 0 else 0
            scores.append(normalized_score)
        
        scores_arr = np.array(scores)
        
        # Basic statistics
        avg_score = np.mean(scores_arr)
        score_variance = np.std(scores_arr)
        best_score = np.max(scores_arr)
        worst_score = np.min(scores_arr)
        
        # Recent performance (last 3 assessments)
        recent_scores = scores[:3] if len(scores) >= 3 else scores
        recent_avg = np.mean(recent_scores) if recent_scores else 0
        
        # Trend calculation
        if len(scores) >= 4:
            recent = np.mean(scores[:2])
            older = np.mean(scores[-2:])
            trend = recent - older
        else:
            trend = 0
        
        return {
            'avg_score': avg_score,
            'recent_avg_score': recent_avg,
            'score_trend': trend,
            'score_variance': score_variance,
            'completion_rate': len(assessments) / PERFORMANCE_HISTORY_LIMIT,
            'num_assessments': len(assessments),
            'best_score': best_score,
            'worst_score': worst_score,
        }
    
    def _extract_engagement_features(self, engagement: List[Dict]) -> Dict[str, float]:
        """Extract engagement-related features"""
        if not engagement:
            return {
                'avg_participation': 0.0,
                'avg_completion_rate': 0.0,
                'avg_interaction': 0.0,
                'engagement_trend': 0.0,
                'engagement_consistency': 0.0,
            }
        
        df = pd.DataFrame(engagement)
        
        # Average metrics
        avg_participation = df['participation_score'].mean() if 'participation_score' in df else 0
        avg_completion = df['assignment_completion_rate'].mean() if 'assignment_completion_rate' in df else 0
        avg_interaction = df['class_interaction'].mean() if 'class_interaction' in df else 0
        
        # Trend
        if len(df) >= 4:
            recent = df.head(2)[['participation_score', 'assignment_completion_rate']].mean().mean()
            older = df.tail(2)[['participation_score', 'assignment_completion_rate']].mean().mean()
            trend = recent - older
        else:
            trend = 0
        
        # Consistency (inverse of variance)
        consistency = 1 / (1 + df['participation_score'].std()) if len(df) > 1 else 0
        
        return {
            'avg_participation': avg_participation,
            'avg_completion_rate': avg_completion,
            'avg_interaction': avg_interaction,
            'engagement_trend': trend,
            'engagement_consistency': consistency,
        }
    
    def _extract_learning_gap_features(self, gaps: List[Dict]) -> Dict[str, float]:
        """Extract learning gap features"""
        if not gaps:
            return {
                'num_learning_gaps': 0.0,
                'high_severity_gaps': 0.0,
                'medium_severity_gaps': 0.0,
                'low_severity_gaps': 0.0,
                'gap_severity_score': 0.0,
            }
        
        # Count by severity
        high_count = len([g for g in gaps if g.get('severity') == 'high'])
        medium_count = len([g for g in gaps if g.get('severity') == 'medium'])
        low_count = len([g for g in gaps if g.get('severity') == 'low'])
        
        # Weighted severity score
        severity_score = (high_count * 3 + medium_count * 2 + low_count * 1) / max(len(gaps), 1)
        
        return {
            'num_learning_gaps': len(gaps),
            'high_severity_gaps': high_count,
            'medium_severity_gaps': medium_count,
            'low_severity_gaps': low_count,
            'gap_severity_score': severity_score,
        }
    
    def _extract_temporal_features(
        self, 
        attendance: List[Dict], 
        assessments: List[Dict],
        engagement: List[Dict]
    ) -> Dict[str, float]:
        """Extract time-based features"""
        features = {}
        
        # Days since last activity
        all_dates = []
        
        if attendance:
            all_dates.extend([a.get('date') for a in attendance if a.get('date')])
        if assessments:
            all_dates.extend([a.get('completed_at') for a in assessments if a.get('completed_at')])
        if engagement:
            all_dates.extend([e.get('date') for e in engagement if e.get('date')])
        
        if all_dates:
            try:
                most_recent = max(pd.to_datetime(all_dates))
                days_since_last_activity = (datetime.now() - most_recent).days
            except:
                days_since_last_activity = 0
        else:
            days_since_last_activity = 999
        
        features['days_since_last_activity'] = min(days_since_last_activity, 90)
        
        # Activity frequency (events per week)
        if all_dates:
            features['activity_frequency'] = len(all_dates) / max(ATTENDANCE_WINDOW_DAYS / 7, 1)
        else:
            features['activity_frequency'] = 0
        
        return features
    
    def extract_features_batch(self, students_data: List[Dict[str, Any]]) -> pd.DataFrame:
        """Extract features for multiple students"""
        features_list = []
        student_ids = []
        
        for student_data in students_data:
            features = self.extract_features(student_data)
            features_list.append(features)
            student_ids.append(student_data.get('student', {}).get('id'))
        
        df = pd.DataFrame(features_list)
        df['student_id'] = student_ids
        
        return df
    
    def get_feature_names(self) -> List[str]:
        """Return list of feature names"""
        return self.feature_names
