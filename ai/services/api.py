"""
FastAPI Microservice for ML Predictions
Exposes ML models via REST API
"""
import os

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uvicorn

from ai.services.prediction_service import get_prediction_service
from ai.training.trainer import ModelTrainer
from ai.database import MLDatabase
from ai.config import API_HOST, API_PORT, MODEL_VERSION

app = FastAPI(
    title="EduPilot ML Analytics Engine",
    version=MODEL_VERSION,
    description="Machine Learning microservice for student analytics"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request/Response Models
class PredictionRequest(BaseModel):
    student_id: str
    use_cache: bool = True

class ClassPredictionRequest(BaseModel):
    class_id: str

class RetrainRequest(BaseModel):
    force: bool = False

# Initialize services
prediction_service = None
db = MLDatabase()

@app.on_event("startup")
async def startup_event():
    """Initialize ML service on startup"""
    global prediction_service
    try:
        prediction_service = get_prediction_service()
        print("✓ ML Prediction Service initialized")
    except Exception as e:
        print(f"✗ Failed to initialize ML service: {e}")
        print("  Models need to be trained first. Run: python ai/training/trainer.py")

@app.get("/")
def root():
    """Health check"""
    return {
        "service": "EduPilot ML Analytics Engine",
        "version": MODEL_VERSION,
        "status": "running",
        "models_loaded": prediction_service is not None
    }

@app.get("/health")
def health_check():
    """Detailed health check"""
    if prediction_service is None:
        return {"status": "unhealthy", "reason": "Models not loaded"}
    
    return {
        "status": "healthy",
        "models": {
            "performance": prediction_service.performance_model.is_trained,
            "risk": prediction_service.risk_model.is_trained,
            "clustering": prediction_service.clustering_model.is_trained
        },
        "version": MODEL_VERSION
    }

@app.post("/api/ai/predict/{student_id}")
def predict_student(student_id: str, use_cache: bool = True):
    """
    Generate ML analytics for a single student
    
    Returns:
        Complete analytics including predictions, risk level, and recommendations
    """
    if prediction_service is None:
        raise HTTPException(status_code=503, detail="ML service not initialized")
    
    try:
        analytics = prediction_service.predict_student(student_id, use_cache=use_cache)
        return {
            "success": True,
            "data": analytics
        }
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@app.post("/api/ai/predict/class/{class_id}")
def predict_class(class_id: str):
    """Generate predictions for all students in a class"""
    if prediction_service is None:
        raise HTTPException(status_code=503, detail="ML service not initialized")
    
    try:
        analytics_list = prediction_service.predict_class(class_id)
        return {
            "success": True,
            "data": analytics_list,
            "count": len(analytics_list)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Class prediction failed: {str(e)}")

@app.get("/api/ai/analytics/{student_id}")
def get_analytics(student_id: str):
    """Retrieve saved analytics for a student"""
    try:
        analytics = db.get_analytics(student_id, latest=True)
        
        if analytics is None:
            raise HTTPException(status_code=404, detail="No analytics found for this student")
        
        return {
            "success": True,
            "data": analytics
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/ai/analytics/class/{class_id}")
def get_class_analytics(class_id: str):
    """Get analytics for all students in a class"""
    try:
        analytics_list = db.get_class_analytics(class_id)
        return {
            "success": True,
            "data": analytics_list,
            "count": len(analytics_list)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/ai/retrain")
def retrain_models(background_tasks: BackgroundTasks, force: bool = False):
    """
    Trigger model retraining
    
    Args:
        force: If True, retrain regardless of conditions
    """
    def train_task():
        trainer = ModelTrainer()
        trainer.train_all_models()
    
    background_tasks.add_task(train_task)
    
    return {
        "success": True,
        "message": "Model retraining started in background",
        "force": force
    }

@app.get("/api/ai/model/info")
def get_model_info():
    """Get information about trained models"""
    if prediction_service is None:
        raise HTTPException(status_code=503, detail="ML service not initialized")
    
    return {
        "success": True,
        "data": {
            "performance_model": prediction_service.performance_model.metadata,
            "risk_model": prediction_service.risk_model.metadata,
            "clustering_model": prediction_service.clustering_model.cluster_profiles,
            "version": MODEL_VERSION
        }
    }

@app.get("/api/ai/metrics")
def get_metrics():
    """Get ML system metrics for admin dashboard"""
    try:
        metrics = db.get_model_performance_metrics()
        return {
            "success": True,
            "data": metrics
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/ai/cache/{student_id}")
def invalidate_cache(student_id: str):
    """Invalidate prediction cache for a student"""
    if prediction_service is None:
        raise HTTPException(status_code=503, detail="ML service not initialized")
    
    prediction_service.invalidate_cache(student_id)
    return {
        "success": True,
        "message": f"Cache invalidated for student {student_id}"
    }

def start_server():
    """Start the FastAPI server"""
    uvicorn.run(
        "api:app",
        host=API_HOST,
        port=API_PORT,
        reload=True,
        log_level="info"
    )

if __name__ == "__main__":
    start_server()
