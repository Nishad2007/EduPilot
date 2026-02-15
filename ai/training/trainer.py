"""
ML Model Trainer
Trains performance predictor, risk classifier, and clustering models
"""
import os
import numpy as np
import pandas as pd
from datetime import datetime
from pathlib import Path

# Support multiple database backends
DATABASE_TYPE = os.getenv('ML_DATABASE_TYPE', 'firebase')

if DATABASE_TYPE == 'firebase':
    from ai.database_firebase import get_db
elif DATABASE_TYPE == 'csv':
    from ai.database_csv import get_db
else:
    from ai.database import MLDatabase as get_db

from ai.models.performance_predictor import PerformancePredictor
from ai.models.risk_classifier import RiskClassifier
from ai.models.pattern_clustering import PatternClustering
from ai.utils.feature_engineering import FeatureEngineer
from ai.config import MIN_TRAINING_SAMPLES, MODEL_VERSION, MODEL_METADATA_PATH


class ModelTrainer:
    """Train all ML models"""
    
    def __init__(self):
        self.db = get_db()
        self.feature_engineer = FeatureEngineer()
        self.performance_model = PerformancePredictor()
        self.risk_model = RiskClassifier()
        self.clustering_model = PatternClustering()
    
    def prepare_training_data(self) -> tuple:
        """Prepare training data from database"""
        print("Fetching training data from database...")
        raw_data = self.db.get_training_data()

        if len(raw_data) < MIN_TRAINING_SAMPLES:
            raise ValueError(
                f"Insufficient training data. Need at least {MIN_TRAINING_SAMPLES}, "
                f"got {len(raw_data)}"
            )

        # Handle missing values
        raw_data = raw_data.fillna(0)

        print(f"Processing {len(raw_data)} student records...")

        # If using CSV backend
        if DATABASE_TYPE == "csv":
            # Select only numerical features for training
            feature_cols = [
                'attendance_rate', 'avg_score', 'score_trend', 
                'participation_score', 'voice_tone_score', 'question_frequency',
                'behavioral_score', 'assignment_completion_rate', 'identified_gaps_count'
            ]
            
            # Ensure all columns exist
            available_cols = [c for c in feature_cols if c in raw_data.columns]
            features_df = raw_data[available_cols]
            
            X = features_df.values
            y_risk = raw_data["risk_level"].values

            # Convert risk labels to numeric
            risk_map = {"low": 0, "medium": 1, "high": 2}
            y_risk = np.array([risk_map.get(r, 1) for r in y_risk])

            # Performance target = avg_score
            y_performance = raw_data["avg_score"].values

            print(f"Prepared {len(X)} samples with {X.shape[1]} features: {available_cols}")
            return X, y_performance, y_risk, available_cols

        # -------------------------------
        # For firebase / complex backend
        # -------------------------------
        features_list = []
        performance_targets = []

        for idx, row in raw_data.iterrows():
            try:
                student_data = {
                    'student': row.get('student', {}),
                    'attendance': row.get('attendance', []),
                    'assessments': row.get('assessments', []),
                    'engagement': row.get('engagement', []),
                    'learning_gaps': row.get('learning_gaps', []),
                }

                features = self.feature_engineer.extract_features(student_data)
                features_list.append(features)

                performance_targets.append(50)  # placeholder

            except Exception as e:
                print(f"Error processing student record {idx}: {e}")
                continue

        features_df = pd.DataFrame(features_list)
        X = features_df.values
        y_performance = np.array(performance_targets)

        return X, y_performance, None, features_df.columns.tolist()
    
    def train_all_models(self):
        """Train all ML models"""
        print("\n" + "="*60)
        print("TRAINING ML MODELS")
        print("="*60)
        
        # Prepare data
        X, y_performance, y_risk, feature_names = self.prepare_training_data()
        
        # Train performance predictor
        print("\n[1/3] Training Performance Predictor...")
        perf_metrics = self.performance_model.train(X, y_performance)
        print(f"✓ Performance Model - R² Score: {perf_metrics.get('test_score', 'N/A'):.3f}")
        
        # Train risk classifier (only if we have risk labels)
        if y_risk is not None:
            print("\n[2/3] Training Risk Classifier...")
            risk_metrics = self.risk_model.train(X, y_risk)
            print(f"✓ Risk Model - Accuracy: {risk_metrics.get('test_accuracy', 'N/A'):.3f}")
        else:
            print("\n[2/3] Skipping Risk Classifier (no risk labels)")
            risk_metrics = {}
        
        # Train clustering model
        print("\n[3/3] Training Pattern Clustering...")
        cluster_metrics = self.clustering_model.train(X)
        print(f"✓ Clustering Model - {cluster_metrics.get('n_clusters', 'N/A')} clusters identified")
        
        # Save models
        print("\nSaving models...")
        if self.performance_model.is_trained:
            self.performance_model.save()
        if self.risk_model.is_trained:
            self.risk_model.save()
        if self.clustering_model.is_trained:
            self.clustering_model.save()
        
        print("\n" + "="*60)
        print("✓ ALL MODELS TRAINED SUCCESSFULLY")
        print("="*60)
        
        return {
            'performance': perf_metrics,
            'risk': risk_metrics,
            'clustering': cluster_metrics,
            'timestamp': datetime.now().isoformat()
        }


if __name__ == '__main__':
    trainer = ModelTrainer()
    trainer.train_all_models()