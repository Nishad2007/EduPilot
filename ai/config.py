"""
ML Analytics Engine Configuration
Centralizes all configuration for the ML system
"""
import os
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
load_dotenv()

# Database Configuration
SUPABASE_URL = os.getenv('NEXT_PUBLIC_SUPABASE_URL', '')
SUPABASE_SERVICE_KEY = os.getenv('SUPABASE_SERVICE_ROLE_KEY', '')
SUPABASE_ANON_KEY = os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '')

# Model Configuration
MODEL_DIR = Path(__file__).parent / 'models' / 'saved'
MODEL_DIR.mkdir(parents=True, exist_ok=True)

PERFORMANCE_MODEL_PATH = MODEL_DIR / 'performance_predictor.joblib'
RISK_MODEL_PATH = MODEL_DIR / 'risk_classifier.joblib'
CLUSTERING_MODEL_PATH = MODEL_DIR / 'pattern_clustering.joblib'
SCALER_PATH = MODEL_DIR / 'feature_scaler.joblib'

# Model Version Tracking
MODEL_VERSION = os.getenv('ML_MODEL_VERSION', '1.0.0')
MODEL_METADATA_PATH = MODEL_DIR / 'model_metadata.json'

# Training Configuration
MIN_TRAINING_SAMPLES = 50  # Minimum samples needed to train
TRAIN_TEST_SPLIT = 0.2
RANDOM_STATE = 42
CV_FOLDS = 5

# Feature Engineering
ATTENDANCE_WINDOW_DAYS = 30
PERFORMANCE_HISTORY_LIMIT = 10
ENGAGEMENT_WINDOW_DAYS = 14

# Prediction Configuration
PREDICTION_CACHE_TTL = 3600  # 1 hour in seconds
CONFIDENCE_THRESHOLD = 0.6
INFERENCE_TIMEOUT_MS = 300  # Max 300ms for inference

# Risk Classification Thresholds
RISK_THRESHOLDS = {
    'low': 0.33,
    'medium': 0.66,
    'high': 1.0
}

# Recommendation Engine
MAX_RECOMMENDATIONS_PER_STUDENT = 5
RECOMMENDATION_CONFIDENCE_MIN = 0.5

# Retraining Schedule
AUTO_RETRAIN_ENABLED = os.getenv('ML_AUTO_RETRAIN', 'true').lower() == 'true'
RETRAIN_MIN_NEW_SAMPLES = 100  # Retrain after this many new samples
RETRAIN_CRON_SCHEDULE = "0 2 * * 0"  # Every Sunday at 2 AM

# Performance Optimization
BATCH_PREDICTION_SIZE = 100
ENABLE_CACHING = True
PARALLEL_JOBS = -1  # Use all CPU cores

# Logging
LOG_LEVEL = os.getenv('ML_LOG_LEVEL', 'INFO')
LOG_PREDICTIONS = True
LOG_TRAINING_METRICS = True

# API Configuration (for FastAPI microservice)
API_HOST = os.getenv('ML_API_HOST', '0.0.0.0')
API_PORT = int(os.getenv('ML_API_PORT', '8001'))
API_WORKERS = int(os.getenv('ML_API_WORKERS', '4'))
