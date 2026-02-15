#!/usr/bin/env python3
"""
ML Analytics Service Starter Script
Starts the FastAPI microservice for ML predictions
"""
import sys
import os

from ai.services.api import start_server

if __name__ == "__main__":
    print("=" * 60)
    print("Starting EduPilot ML Analytics Engine")
    print("=" * 60)
    print()
    
    # Check which models exist
    from ai.config import PERFORMANCE_MODEL_PATH, RISK_MODEL_PATH, CLUSTERING_MODEL_PATH
    
    existing_models = {
        "Performance": PERFORMANCE_MODEL_PATH.exists(),
        "Risk": RISK_MODEL_PATH.exists(),
        "Clustering": CLUSTERING_MODEL_PATH.exists()
    }
    
    for model_name, exists in existing_models.items():
        status = "✓" if exists else "✗"
        print(f"{status} {model_name} Model")
    
    if not all(existing_models.values()):
        print("\n⚠️  WARNING: Some ML models are missing!")
        if not any(existing_models.values()):
            print("   Please train models first: npm run ml:train")
            response = input("Start service anyway? (y/N): ")
            if response.lower() != 'y':
                sys.exit(1)
        else:
            print("   Service will start with limited functionality.")
    
    print("✓ Starting ML service...")
    print()
    start_server()
