"""
Learning Pattern Clustering Model
Groups students by similar learning patterns
"""
import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
import joblib
from typing import Dict, List, Any
import json

from ai.config import CLUSTERING_MODEL_PATH, RANDOM_STATE

class PatternClustering:
    """Clusters students into learning pattern groups"""
    
    def __init__(self, n_clusters: int = 4):
        self.n_clusters = n_clusters
        self.model = None
        self.scaler = StandardScaler()
        self.is_trained = False
        self.cluster_profiles = {}
    
    def train(self, X: np.ndarray) -> Dict[str, Any]:
        """Train clustering model"""
        # Scale features
        X_scaled = self.scaler.fit_transform(X)
        
        # Train KMeans
        self.model = KMeans(
            n_clusters=self.n_clusters,
            random_state=RANDOM_STATE,
            n_init=10
        )
        
        clusters = self.model.fit_predict(X_scaled)
        
        # Analyze cluster profiles
        self._analyze_cluster_profiles(X, clusters)
        
        self.is_trained = True
        
        return {
            'n_clusters': self.n_clusters,
            'inertia': float(self.model.inertia_),
            'cluster_profiles': self.cluster_profiles
        }
    
    def _analyze_cluster_profiles(self, X: np.ndarray, clusters: np.ndarray):
        """Analyze characteristics of each cluster"""
        for i in range(self.n_clusters):
            cluster_data = X[clusters == i]
            
            if len(cluster_data) > 0:
                self.cluster_profiles[i] = {
                    'size': int(len(cluster_data)),
                    'label': self._label_cluster(cluster_data),
                }
    
    def _label_cluster(self, cluster_data: np.ndarray) -> str:
        """Generate descriptive label for cluster"""
        # This is simplified - adjust based on actual feature positions
        avg_metrics = np.mean(cluster_data, axis=0)
        
        # Heuristic labeling
        if avg_metrics[6] > 80:  # avg_score index
            return 'high_performers'
        elif avg_metrics[0] < 0.7:  # attendance_rate
            return 'at_risk_attendance'
        elif avg_metrics[13] < 0.5:  # engagement
            return 'low_engagement'
        else:
            return 'steady_performers'
    
    def predict(self, X: np.ndarray) -> np.ndarray:
        """Assign students to clusters"""
        if not self.is_trained:
            raise ValueError("Model not trained")
        
        X_scaled = self.scaler.transform(X)
        return self.model.predict(X_scaled)
    
    def save(self):
        """Save model"""
        if not self.is_trained:
            raise ValueError("Cannot save untrained model")
        
        joblib.dump({
            'model': self.model,
            'scaler': self.scaler,
            'cluster_profiles': self.cluster_profiles
        }, CLUSTERING_MODEL_PATH)
    
    def load(self):
        """Load model"""
        try:
            data = joblib.load(CLUSTERING_MODEL_PATH)
            self.model = data['model']
            self.scaler = data['scaler']
            self.cluster_profiles = data.get('cluster_profiles', {})
            self.is_trained = True
            return True
        except FileNotFoundError:
            return False
