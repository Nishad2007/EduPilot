"""
Automated Retraining Scheduler
Monitors data and triggers retraining when needed
"""
import sys
import os

import schedule
import time
from datetime import datetime, timedelta
from typing import Dict, Any

from ai.database import MLDatabase
from ai.training.trainer import ModelTrainer
from ai.config import (
    AUTO_RETRAIN_ENABLED, RETRAIN_MIN_NEW_SAMPLES, 
    RETRAIN_CRON_SCHEDULE, MODEL_METADATA_PATH
)

class RetrainScheduler:
    """Manages automated model retraining"""
    
    def __init__(self):
        self.db = MLDatabase()
        self.trainer = ModelTrainer()
        self.last_training_date = self._get_last_training_date()
    
    def _get_last_training_date(self) -> datetime:
        """Get the date of last training session"""
        metadata_file = MODEL_METADATA_PATH.parent / 'training_history.json'
        
        if metadata_file.exists():
            import json
            with open(metadata_file, 'r') as f:
                history = json.load(f)
                if history:
                    last_session = history[-1]
                    return datetime.fromisoformat(last_session['completed_at'])
        
        # Default to 30 days ago if no history
        return datetime.now() - timedelta(days=30)
    
    def should_retrain(self) -> tuple[bool, str]:
        """
        Check if retraining is needed
        
        Returns:
            (should_retrain, reason)
        """
        # Check new data since last training
        new_data = self.db.get_training_data(min_date=self.last_training_date)
        new_samples = len(new_data)
        
        if new_samples >= RETRAIN_MIN_NEW_SAMPLES:
            return True, f"{new_samples} new samples available (threshold: {RETRAIN_MIN_NEW_SAMPLES})"
        
        # Check age of current model
        days_since_training = (datetime.now() - self.last_training_date).days
        if days_since_training > 30:
            return True, f"Model is {days_since_training} days old"
        
        return False, "No retraining needed"
    
    def retrain_if_needed(self):
        """Check and retrain if conditions are met"""
        print(f"\n[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] Checking retraining conditions...")
        
        should_retrain, reason = self.should_retrain()
        
        if should_retrain:
            print(f"✓ Retraining triggered: {reason}")
            try:
                results = self.trainer.train_all_models()
                self.last_training_date = datetime.now()
                print("✓ Retraining completed successfully")
            except Exception as e:
                print(f"✗ Retraining failed: {e}")
        else:
            print(f"○ {reason}")
    
    def run_scheduled(self):
        """Run scheduled retraining checks"""
        if not AUTO_RETRAIN_ENABLED:
            print("Auto-retraining is disabled")
            return
        
        print("Starting retraining scheduler...")
        print(f"Schedule: {RETRAIN_CRON_SCHEDULE}")
        
        # Schedule weekly retraining check (every Sunday at 2 AM)
        schedule.every().sunday.at("02:00").do(self.retrain_if_needed)
        
        # Also check daily for immediate needs
        schedule.every().day.at("03:00").do(self.retrain_if_needed)
        
        print("Scheduler running. Press Ctrl+C to stop.")
        
        while True:
            schedule.run_pending()
            time.sleep(3600)  # Check every hour

def main():
    """Run retraining scheduler"""
    scheduler = RetrainScheduler()
    
    # Option to trigger immediate retraining
    if len(sys.argv) > 1 and sys.argv[1] == '--now':
        print("Triggering immediate retraining...")
        scheduler.retrain_if_needed()
    else:
        scheduler.run_scheduled()

if __name__ == '__main__':
    main()
