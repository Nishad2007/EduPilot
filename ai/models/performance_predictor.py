"""
Performance Predictor Model
Predicts future student performance based on historical data
"""
import numpy as np
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split, cross_val_score
import joblib
from typing import Dict, Tuple, Any
import json
from datetime import datetime

from ai.config import (
    PERFORMANCE_MODEL_PATH, SCALER_PATH, MODEL_VERSION,
    TRAIN_TEST_SPLIT, RANDOM_STATE, CV_FOLDS, MODEL_METADATA_PATH
)

class PerformancePredictor:
    """Predicts future student performance scores"""
    
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.is_trained = False
        self.feature_importance = {}
        self.metadata = {}
    
    def train(self, X: np.ndarray, y: np.ndarray) -> Dict[str, Any]:
        """
        Train the performance prediction model
        
        Args:
            X: Feature matrix (samples x features)
            y: Target scores (0-100)
        
        Returns:
            Training metrics and metadata
        """
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=TRAIN_TEST_SPLIT, random_state=RANDOM_STATE
        )
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        # Train model (using Gradient Boosting for better performance prediction)
        self.model = GradientBoostingRegressor(
            n_estimators=100,
            learning_rate=0.1,
            max_depth=5,
            random_state=RANDOM_STATE,
            subsample=0.8
        )
        
        self.model.fit(X_train_scaled, y_train)
        
        # Evaluate
        train_score = self.model.score(X_train_scaled, y_train)
        test_score = self.model.score(X_test_scaled, y_test)
        
        # Cross-validation
        cv_scores = cross_val_score(
            self.model, X_train_scaled, y_train, 
            cv=CV_FOLDS, scoring='r2'
        )
        
        # Predictions
        y_pred = self.model.predict(X_test_scaled)
        mae = np.mean(np.abs(y_test - y_pred))
        rmse = np.sqrt(np.mean((y_test - y_pred) ** 2))
        
        # Feature importance
        if hasattr(self.model, 'feature_importances_'):
            self.feature_importance = dict(enumerate(self.model.feature_importances_))
        
        # Store metadata
        self.metadata = {
            'model_type': 'GradientBoostingRegressor',
            'model_version': MODEL_VERSION,
            'trained_at': datetime.now().isoformat(),
            'n_samples': len(X),
            'n_features': X.shape[1],
            'train_score': float(train_score),
            'test_score': float(test_score),
            'cv_mean_score': float(cv_scores.mean()),
            'cv_std_score': float(cv_scores.std()),
            'mae': float(mae),
            'rmse': float(rmse),
        }
        
        self.is_trained = True
        
        return self.metadata
    
    def predict(self, X: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """
        Predict performance scores
        
        Args:
            X: Feature matrix
        
        Returns:
            Tuple of (predictions, confidence_scores)
        """
        if not self.is_trained:
            raise ValueError("Model not trained. Call train() first or load() a trained model.")
        
        X_scaled = self.scaler.transform(X)
        predictions = self.model.predict(X_scaled)
        
        # Clip predictions to valid range [0, 100]
        predictions = np.clip(predictions, 0, 100)
        
        # Calculate confidence based on prediction variance
        # Using individual tree predictions for ensemble uncertainty
        if hasattr(self.model, 'estimators_'):
            tree_predictions = np.array([
                tree.predict(X_scaled) for tree in self.model.estimators_.flatten()
            ])
            prediction_std = np.std(tree_predictions, axis=0)
            # Convert std to confidence (inverse relationship)
            confidence = 1 / (1 + prediction_std / 10)  # Normalize
        else:
            confidence = np.ones(len(predictions)) * 0.8  # Default confidence
        
        return predictions, confidence
    
    def predict_single(self, features: Dict[str, float]) -> Dict[str, Any]:
        """
        Predict for a single student
        
        Args:
            features: Dictionary of feature values
        
        Returns:
            Prediction result with metadata
        """
        # Convert to array
        X = np.array([list(features.values())]).reshape(1, -1)
        
        predictions, confidence = self.predict(X)
        
        return {
            'predicted_score': float(predictions[0]),
            'confidence': float(confidence[0]),
            'performance_category': self._categorize_performance(predictions[0]),
        }
    
    def _categorize_performance(self, score: float) -> str:
        """Categorize performance into levels"""
        if score >= 90:
            return 'excellent'
        elif score >= 75:
            return 'good'
        elif score >= 60:
            return 'average'
        elif score >= 50:
            return 'below_average'
        else:
            return 'needs_attention'
    
    def save(self):
        """Save model and scaler to disk"""
        if not self.is_trained:
            raise ValueError("Cannot save untrained model")
        
        joblib.dump(self.model, PERFORMANCE_MODEL_PATH)
        joblib.dump(self.scaler, SCALER_PATH)
        
        # Save metadata
        with open(MODEL_METADATA_PATH, 'w') as f:
            json.dump(self.metadata, f, indent=2)
        
        print(f"Model saved to {PERFORMANCE_MODEL_PATH}")
    
    def load(self):
        """Load trained model from disk"""
        try:
            self.model = joblib.load(PERFORMANCE_MODEL_PATH)
            self.scaler = joblib.load(SCALER_PATH)
            
            # Load metadata
            if MODEL_METADATA_PATH.exists():
                with open(MODEL_METADATA_PATH, 'r') as f:
                    self.metadata = json.load(f)
            
            self.is_trained = True
            print(f"Model loaded from {PERFORMANCE_MODEL_PATH}")
            return True
        except FileNotFoundError:
            print("No saved model found")
            return False
    
    def get_feature_importance(self, feature_names: list = None) -> Dict[str, float]:
        """Get feature importance scores"""
        if not self.feature_importance:
            return {}
        
        if feature_names and len(feature_names) == len(self.feature_importance):
            return {
                name: float(self.feature_importance[i]) 
                for i, name in enumerate(feature_names)
            }
        
        return self.feature_importance
