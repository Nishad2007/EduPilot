"""
Simple CSV Database Client for ML Training
No Supabase. No Firebase.
Only local CSV file.
"""

import os
import pandas as pd
from typing import Dict, Any, Optional


class MLDatabase:
    """Simple CSV-based database for ML system"""

    def __init__(self):
        self.data_path = "ai/training_data/training_dataset.csv"

    def get_training_data(self, min_date: Optional[str] = None) -> pd.DataFrame:
        """Load training data from CSV"""
        if not os.path.exists(self.data_path):
            raise FileNotFoundError(
                f"Training dataset not found at {self.data_path}"
            )

        df = pd.read_csv(self.data_path)
        return df

    def get_student_data(self, student_id: str) -> Dict[str, Any]:
        """Fetch single student data from CSV"""
        df = self.get_training_data()
        student = df[df["student_id"] == student_id]

        if student.empty:
            raise ValueError(f"Student {student_id} not found")

        return student.iloc[0].to_dict()

    def save_analytics(self, student_id: str, analytics: Dict[str, Any]) -> str:
        """Dummy save method (no database)"""
        return "local_csv_mode"

    def get_analytics(self, student_id: str, latest: bool = True):
        return None

    def get_class_analytics(self, class_id: str):
        return []

    def get_model_performance_metrics(self):
        return {
            "mode": "csv_only",
            "note": "No database connected"
        }