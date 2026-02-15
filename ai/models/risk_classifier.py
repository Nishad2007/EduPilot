"""
Risk Classifier Model
Classifies students into risk levels (Low/Medium/High)
"""
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import classification_report, confusion_matrix
import joblib
from typing import Dict, Tuple, Any, List
import json
from datetime import datetime

from ai.config import (
    RISK_MODEL_PATH, MODEL_VERSION, RISK_THRESHOLDS,
    TRAIN_TEST_SPLIT, RANDOM_STATE, CV_FOLDS
)

class RiskClassifier:
    """Classifies student risk levels based on multiple factors"""
    
    def __init__(self):
        self.model = None
        self.label_encoder = LabelEncoder()
        self.is_trained = False
        self.class_names = ['low', 'medium', 'high']
        self.metadata = {}
    
    def _calculate_risk_labels(self, features: np.ndarray) -> np.ndarray:
        """
        Calculate risk labels based on features
        Uses a composite score from attendance, performance, and engagement
        """
        # Assume features include these key indicators (adjust indices as needed)
        # This is a heuristic - in practice, you'd use labeled data
        
        risk_scores = []
        for sample in features:
            # Extract key metrics (adjust based on feature engineering)
            attendance_rate = sample[0] if len(sample) > 0 else 0.5
            avg_score = sample[6] if len(sample) > 6 else 50
            engagement = sample[13] if len(sample) > 13 else 0.5
            
            # Normalize to 0-1
            norm_attendance = attendance_rate
            norm_performance = avg_score / 100
            norm_engagement = engagement
            
            # Composite risk score (lower is higher risk)
            composite = (norm_attendance * 0.3 + norm_performance * 0.5 + norm_engagement * 0.2)
            
            risk_scores.append(composite)
        
        risk_scores = np.array(risk_scores)
        
        # Classify based on thresholds
        labels = []
        for score in risk_scores:
            if score >= 0.66:
                labels.append('low')
            elif score >= 0.33:
                labels.append('medium')
            else:
                labels.append('high')
        
        return np.array(labels)
    
    def train(self, X: np.ndarray, y: np.ndarray = None) -> Dict[str, Any]:
        """
        Train the risk classification model
        
        Args:
            X: Feature matrix
            y: Risk labels (optional - will be calculated if not provided)
        
        Returns:
            Training metrics
        """
        # If no labels provided, calculate them
        if y is None:
            y = self._calculate_risk_labels(X)
        
        # Encode labels
        y_encoded = self.label_encoder.fit_transform(y)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y_encoded, test_size=TRAIN_TEST_SPLIT, 
            random_state=RANDOM_STATE, stratify=y_encoded
        )
        
        # Train Random Forest Classifier
        self.model = RandomForestClassifier(
            n_estimators=100,
            max_depth=10,
            min_samples_split=5,
            random_state=RANDOM_STATE,
            class_weight='balanced'
        )
        
        self.model.fit(X_train, y_train)
        
        # Evaluate
        train_score = self.model.score(X_train, y_train)
        test_score = self.model.score(X_test, y_test)
        
        # Cross-validation
        cv_scores = cross_val_score(
            self.model, X_train, y_train, 
            cv=CV_FOLDS, scoring='accuracy'
        )
        
        # Predictions and detailed metrics
        y_pred = self.model.predict(X_test)
        
        # Classification report
        report = classification_report(
            y_test, y_pred, 
            target_names=self.class_names,
            output_dict=True
        )
        
        # Confusion matrix
        cm = confusion_matrix(y_test, y_pred)
        
        # Store metadata
        self.metadata = {
            'model_type': 'RandomForestClassifier',
            'model_version': MODEL_VERSION,
            'trained_at': datetime.now().isoformat(),
            'n_samples': len(X),
            'n_features': X.shape[1],
            'train_accuracy': float(train_score),
            'test_accuracy': float(test_score),
            'cv_mean_accuracy': float(cv_scores.mean()),
            'cv_std_accuracy': float(cv_scores.std()),
            'class_distribution': {
                cls: int(np.sum(y_encoded == i)) 
                for i, cls in enumerate(self.class_names)
            },
            'classification_report': report,
            'confusion_matrix': cm.tolist(),
        }
        
        self.is_trained = True
        
        return self.metadata
    
    def predict(self, X: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """
        Predict risk levels
        
        Args:
            X: Feature matrix
        
        Returns:
            Tuple of (risk_labels, probabilities)
        """
        if not self.is_trained:
            raise ValueError("Model not trained. Call train() first or load() a trained model.")
        
        # Get predictions
        predictions = self.model.predict(X)
        probabilities = self.model.predict_proba(X)
        
        # Decode labels
        risk_labels = self.label_encoder.inverse_transform(predictions)
        
        return risk_labels, probabilities
    
    def predict_single(self, features: Dict[str, float]) -> Dict[str, Any]:
        """
        Predict risk for a single student
        
        Args:
            features: Dictionary of feature values
        
        Returns:
            Risk prediction with confidence
        """
        # Convert to array
        X = np.array([list(features.values())]).reshape(1, -1)
        
        risk_labels, probabilities = self.predict(X)
        
        # Get probability for predicted class
        predicted_idx = self.label_encoder.transform([risk_labels[0]])[0]
        confidence = probabilities[0][predicted_idx]
        
        # Get all class probabilities
        class_probs = {
            cls: float(probabilities[0][i]) 
            for i, cls in enumerate(self.class_names)
        }
        
        return {
            'risk_level': risk_labels[0],
            'confidence': float(confidence),
            'class_probabilities': class_probs,
            'risk_factors': self._identify_risk_factors(features, risk_labels[0]),
        }
    
    def _identify_risk_factors(self, features: Dict[str, float], risk_level: str) -> List[str]:
        """Identify key risk factors for a student"""
        factors = []
        
        # Check key metrics
        if features.get('attendance_rate', 1.0) < 0.7:
            factors.append('Low attendance')
        
        if features.get('avg_score', 100) < 60:
            factors.append('Below-average performance')
        
        if features.get('score_trend', 0) < -5:
            factors.append('Declining performance trend')
        
        if features.get('avg_participation', 1.0) < 0.5:
            factors.append('Low engagement')
        
        if features.get('num_learning_gaps', 0) > 3:
            factors.append('Multiple learning gaps')
        
        if features.get('consecutive_absences', 0) >= 3:
            factors.append('Consecutive absences')
        
        return factors
    
    def save(self):
        """Save model to disk"""
        if not self.is_trained:
            raise ValueError("Cannot save untrained model")
        
        joblib.dump({
            'model': self.model,
            'label_encoder': self.label_encoder,
            'metadata': self.metadata
        }, RISK_MODEL_PATH)
        
        print(f"Risk classifier saved to {RISK_MODEL_PATH}")
    
    def load(self):
        """Load trained model from disk"""
        try:
            data = joblib.load(RISK_MODEL_PATH)
            self.model = data['model']
            self.label_encoder = data['label_encoder']
            self.metadata = data.get('metadata', {})
            self.is_trained = True
            print(f"Risk classifier loaded from {RISK_MODEL_PATH}")
            return True
        except FileNotFoundError:
            print("No saved risk model found")
            return False
