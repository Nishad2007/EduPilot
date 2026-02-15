"""
ML Prediction Service
Handles real-time predictions with caching and optimization
"""
import os
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional
import hashlib
import json

# Support multiple database backends
DATABASE_TYPE = os.getenv('ML_DATABASE_TYPE', 'firebase')

if DATABASE_TYPE == 'firebase':
    from ai.database_firebase import get_db
elif DATABASE_TYPE == 'csv':
    from ai.database_csv import get_db
else:
    from ai.database import MLDatabase as get_db
from ai.utils.feature_engineering import FeatureEngineer
from ai.models.performance_predictor import PerformancePredictor
from ai.models.risk_classifier import RiskClassifier
from ai.models.pattern_clustering import PatternClustering
from ai.config import (
    PREDICTION_CACHE_TTL, CONFIDENCE_THRESHOLD, 
    MODEL_VERSION, MAX_RECOMMENDATIONS_PER_STUDENT,
    RECOMMENDATION_CONFIDENCE_MIN
)

class MLPredictionService:
    """Centralized service for all ML predictions"""
    
    def __init__(self):
        self.db = get_db()
        self.feature_engineer = FeatureEngineer()
        
        # Load trained models
        self.performance_model = PerformancePredictor()
        self.risk_model = RiskClassifier()
        self.clustering_model = PatternClustering()
        
        self._load_models()
        
        # Simple in-memory cache (in production, use Redis)
        self.cache = {}
    
    def _load_models(self):
        """Load all trained models"""
        print("Loading ML models...")
        
        models_loaded = {
            'performance': self.performance_model.load(),
            'risk': self.risk_model.load(),
            'clustering': self.clustering_model.load()
        }
        
        if not all(models_loaded.values()):
            missing = [k for k, v in models_loaded.items() if not v]
            raise RuntimeError(
                f"Failed to load models: {missing}. "
                "Please train models first using ai/training/trainer.py"
            )
        
        print("✓ All models loaded successfully")
    
    def predict_student(self, student_id: str, use_cache: bool = True) -> Dict[str, Any]:
        """
        Generate comprehensive ML analytics for a student
        
        Args:
            student_id: Student ID
            use_cache: Whether to use cached predictions
        
        Returns:
            Complete analytics including predictions, risk, and recommendations
        """
        # Check cache
        if use_cache:
            cached = self._get_from_cache(student_id)
            if cached:
                return cached
        
        # Fetch student data
        student_data = self.db.get_student_data(student_id)
        
        # Extract features
        features = self.feature_engineer.extract_features(student_data)
        
        # Make predictions
        analytics = self._generate_analytics(student_id, features, student_data)
        
        # Save to database
        self.db.save_analytics(student_id, analytics)
        
        # Cache result
        self._save_to_cache(student_id, analytics)
        
        return analytics
    
    def _generate_analytics(
        self, 
        student_id: str, 
        features: Dict[str, float],
        student_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Generate complete analytics from features"""
        
        # 1. Performance Prediction
        perf_prediction = self.performance_model.predict_single(features)
        
        # 2. Risk Classification
        risk_prediction = self.risk_model.predict_single(features)
        
        # 3. Learning Pattern Cluster
        X = np.array([list(features.values())]).reshape(1, -1)
        cluster = self.clustering_model.predict(X)[0]
        cluster_info = self.clustering_model.cluster_profiles.get(cluster, {})
        
        # 4. Calculate engagement index
        engagement_index = self._calculate_engagement_index(features)
        
        # 5. Determine trend
        trend = self._calculate_trend(features)
        
        # 6. Identify weak topics
        weak_topics = self._identify_weak_topics(student_data)
        
        # 7. Generate recommendations
        recommendations = self._generate_recommendations(
            features, perf_prediction, risk_prediction, weak_topics
        )
        
        # Compile complete analytics
        analytics = {
            'student_id': student_id,
            'predicted_score': perf_prediction['predicted_score'],
            'performance_category': perf_prediction['performance_category'],
            'risk_level': risk_prediction['risk_level'],
            'risk_factors': risk_prediction['risk_factors'],
            'risk_probabilities': risk_prediction['class_probabilities'],
            'engagement_index': engagement_index,
            'trend': trend,
            'learning_pattern': cluster_info.get('label', 'unknown'),
            'weak_topics': weak_topics,
            'recommendations': recommendations,
            'confidence_score': (
                perf_prediction['confidence'] + risk_prediction['confidence']
            ) / 2,
            'model_version': MODEL_VERSION,
            'generated_at': datetime.now().isoformat(),
            'metadata': {
                'features_used': len(features),
                'cluster_id': int(cluster),
                'cluster_size': cluster_info.get('size', 0),
            }
        }
        
        return analytics
    
    def _calculate_engagement_index(self, features: Dict[str, float]) -> float:
        """Calculate overall engagement index (0-100)"""
        # Weighted combination of engagement metrics
        participation = features.get('avg_participation', 0) * 100
        completion = features.get('avg_completion_rate', 0) * 100
        interaction = features.get('avg_interaction', 0) * 100
        attendance = features.get('attendance_rate', 0) * 100
        
        # Weighted average
        engagement_index = (
            participation * 0.3 +
            completion * 0.3 +
            interaction * 0.2 +
            attendance * 0.2
        )
        
        return round(engagement_index, 2)
    
    def _calculate_trend(self, features: Dict[str, float]) -> str:
        """Determine performance trend"""
        score_trend = features.get('score_trend', 0)
        attendance_trend = features.get('attendance_trend', 0)
        engagement_trend = features.get('engagement_trend', 0)
        
        # Combine trends
        overall_trend = (score_trend + attendance_trend * 10 + engagement_trend * 10) / 3
        
        if overall_trend > 2:
            return 'improving'
        elif overall_trend < -2:
            return 'declining'
        else:
            return 'stable'
    
    def _identify_weak_topics(self, student_data: Dict[str, Any]) -> List[str]:
        """Identify topics where student is struggling"""
        weak_topics = []
        
        # From learning gaps
        gaps = student_data.get('learning_gaps', [])
        for gap in gaps:
            topic = gap.get('topic')
            if topic and topic not in weak_topics:
                weak_topics.append(topic)
        
        # From poor assessment performance
        assessments = student_data.get('assessments', [])
        for assessment in assessments[:5]:  # Last 5 assessments
            score = assessment.get('score', 0)
            total = assessment.get('assessments', {}).get('total_points', 100)
            percentage = (score / total * 100) if total > 0 else 0
            
            if percentage < 60:  # Below passing grade
                topic = assessment.get('assessments', {}).get('topic')
                if topic and topic not in weak_topics:
                    weak_topics.append(topic)
        
        return weak_topics[:5]  # Top 5 weak topics
    
    def _generate_recommendations(
        self,
        features: Dict[str, float],
        perf_prediction: Dict[str, Any],
        risk_prediction: Dict[str, Any],
        weak_topics: List[str]
    ) -> List[Dict[str, str]]:
        """Generate AI-based recommendations"""
        recommendations = []
        
        # Rule-based recommendations with ML insights
        
        # 1. Attendance-based
        if features.get('attendance_rate', 1.0) < 0.8:
            recommendations.append({
                'type': 'intervention',
                'title': 'Improve Attendance',
                'description': 'Student has low attendance rate. Consider meeting with student/parents to address barriers.',
                'priority': 'high' if features.get('attendance_rate', 1.0) < 0.6 else 'medium',
                'confidence': 0.9
            })
        
        # 2. Performance-based
        if perf_prediction['predicted_score'] < 60:
            recommendations.append({
                'type': 'intervention',
                'title': 'Academic Support Needed',
                'description': f'Predicted performance is below passing. Recommend tutoring or additional support in {", ".join(weak_topics[:2]) if weak_topics else "core subjects"}.',
                'priority': 'high',
                'confidence': perf_prediction['confidence']
            })
        
        # 3. Engagement-based
        if features.get('avg_participation', 1.0) < 0.5:
            recommendations.append({
                'type': 'pedagogical',
                'title': 'Boost Student Engagement',
                'description': 'Low participation detected. Try interactive activities, group work, or hands-on projects.',
                'priority': 'medium',
                'confidence': 0.8
            })
        
        # 4. Trend-based
        if features.get('score_trend', 0) < -5:
            recommendations.append({
                'type': 'intervention',
                'title': 'Address Declining Performance',
                'description': 'Performance is declining. Schedule one-on-one check-in to identify challenges.',
                'priority': 'high',
                'confidence': 0.85
            })
        
        # 5. High performer enrichment
        if perf_prediction['predicted_score'] > 85 and features.get('avg_score', 0) > 85:
            recommendations.append({
                'type': 'enrichment',
                'title': 'Provide Advanced Challenges',
                'description': 'High-performing student. Offer advanced projects, leadership roles, or accelerated content.',
                'priority': 'low',
                'confidence': 0.9
            })
        
        # 6. Topic-specific
        if weak_topics:
            recommendations.append({
                'type': 'pedagogical',
                'title': f'Targeted Practice: {weak_topics[0]}',
                'description': f'Focus on {", ".join(weak_topics[:3])}. Provide additional practice materials and formative assessments.',
                'priority': 'medium',
                'confidence': 0.75
            })
        
        # Filter by confidence and limit
        recommendations = [
            r for r in recommendations 
            if r['confidence'] >= RECOMMENDATION_CONFIDENCE_MIN
        ]
        
        return recommendations[:MAX_RECOMMENDATIONS_PER_STUDENT]
    
    def predict_class(self, class_id: str) -> List[Dict[str, Any]]:
        """Generate predictions for all students in a class"""
        # Get all students in class
        students_response = self.db.client.table('students').select('id').eq(
            'class_id', class_id
        ).execute()
        
        results = []
        for student in students_response.data:
            try:
                analytics = self.predict_student(student['id'])
                results.append(analytics)
            except Exception as e:
                print(f"Error predicting for student {student['id']}: {e}")
                continue
        
        return results
    
    def _get_cache_key(self, student_id: str) -> str:
        """Generate cache key"""
        return f"ml_prediction_{student_id}"
    
    def _get_from_cache(self, student_id: str) -> Optional[Dict[str, Any]]:
        """Retrieve from cache if not expired"""
        cache_key = self._get_cache_key(student_id)
        
        if cache_key in self.cache:
            cached_data = self.cache[cache_key]
            cached_time = datetime.fromisoformat(cached_data['cached_at'])
            
            if (datetime.now() - cached_time).seconds < PREDICTION_CACHE_TTL:
                return cached_data['data']
        
        return None
    
    def _save_to_cache(self, student_id: str, data: Dict[str, Any]):
        """Save to cache"""
        cache_key = self._get_cache_key(student_id)
        self.cache[cache_key] = {
            'data': data,
            'cached_at': datetime.now().isoformat()
        }
    
    def invalidate_cache(self, student_id: str):
        """Invalidate cache for a student"""
        cache_key = self._get_cache_key(student_id)
        if cache_key in self.cache:
            del self.cache[cache_key]

# Singleton instance
_prediction_service = None

def get_prediction_service() -> MLPredictionService:
    """Get or create prediction service instance"""
    global _prediction_service
    if _prediction_service is None:
        _prediction_service = MLPredictionService()
    return _prediction_service
