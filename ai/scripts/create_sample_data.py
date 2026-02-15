#!/usr/bin/env python3
"""
Create Sample Training Data (CSV Format)
Generates distinct student personas for better ML clustering and risk classification.
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import os
import random

def generate_sample_training_data(num_students=300, output_dir='ai/training_data'):

    print("=" * 60)
    print("🎲 GENERATING ENHANCED TRAINING DATA (With Personas)")
    print("=" * 60)

    os.makedirs(output_dir, exist_ok=True)
    np.random.seed(42) # For reproducible results

    students = []
    
    # Define distinct personas to ensure clustering works
    personas = [
        # 1. High Performers (High scores, high engagement, low risk)
        {
            'name': 'Academic Star',
            'weight': 0.25,
            'score_range': (88, 100),
            'attendance_range': (95, 100),
            'engagement_range': (85, 100),
            'voice_tone': (8, 10), # Confident/Positive
            'questions': (5, 10),  # High curiosity
            'behavior': (9, 10)
        },
        # 2. Struggling but Trying (Low scores, high attendance, medium risk)
        {
            'name': 'Hard Worker',
            'weight': 0.20,
            'score_range': (55, 70),
            'attendance_range': (90, 100),
            'engagement_range': (70, 90),
            'voice_tone': (6, 8),  # Anxious but present
            'questions': (8, 15),  # Asking for help
            'behavior': (8, 10)
        },
        # 3. Disengaged / At Risk (Average scores, low attendance, high risk)
        {
            'name': 'Disengaged',
            'weight': 0.20,
            'score_range': (60, 75),
            'attendance_range': (50, 75),
            'engagement_range': (20, 50),
            'voice_tone': (2, 5),  # Bored/Low energy
            'questions': (0, 2),   # Passive
            'behavior': (4, 7)
        },
        # 4. Silent Observer (Good scores, low participation)
        {
            'name': 'Quiet Achiever',
            'weight': 0.15,
            'score_range': (75, 90),
            'attendance_range': (85, 95),
            'engagement_range': (40, 60),
            'voice_tone': (5, 7),  # Neutral
            'questions': (1, 3),   # Rare but good
            'behavior': (9, 10)
        },
         # 5. Critical Risk (Low scores, low attendance)
        {
            'name': 'Critical Risk',
            'weight': 0.20,
            'score_range': (30, 50),
            'attendance_range': (30, 60),
            'engagement_range': (10, 40),
            'voice_tone': (1, 4),  # Frustrated/Absent
            'questions': (0, 1),
            'behavior': (2, 6)
        }
    ]

    print("Generating students based on personas...")

    for i in range(num_students):
        student_id = f"student_{i+1:03d}"
        
        # Select a persona based on weights
        persona = np.random.choice(personas, p=[p['weight'] for p in personas])
        
        # Generate metrics based on persona ranges
        avg_score = np.random.uniform(*persona['score_range'])
        attendance_rate = np.random.uniform(*persona['attendance_range'])
        engagement_base = np.random.uniform(*persona['engagement_range'])
        
        # Voice & Behavior Simulation (Crucial for "Voice Analysis" feature)
        voice_tone = np.random.uniform(*persona['voice_tone'])
        question_freq = int(np.random.uniform(*persona['questions']))
        behavior_score = np.random.uniform(*persona['behavior'])
        
        # Generate Assessment History (for Trend)
        num_assessments = np.random.randint(5, 15)
        scores = np.random.normal(avg_score, 5, num_assessments)
        scores = np.clip(scores, 0, 100) # Keep within 0-100

        recent_avg = scores[-3:].mean() if len(scores) >=3 else scores.mean()
        older_avg = scores[:3].mean() if len(scores) >=3 else scores.mean()
        trend = recent_avg - older_avg

        # 🎯 CALCULATE RISK LEVEL (Ground Truth)
        # Logic: Low attendance OR Low score = High Risk
        if attendance_rate < 70 or avg_score < 55:
            risk_level = "high"
        elif attendance_rate < 85 or avg_score < 70:
            risk_level = "medium"
        else:
            risk_level = "low"

        # Derived metrics
        participation_score = (engagement_base + question_freq * 2) / 1.2
        participation_score = np.clip(participation_score, 0, 100)
        
        # Topics for Learning Gaps (Adding specific topics)
        weak_topics_count = 0
        if avg_score < 75:
            weak_topics_count = np.random.randint(1, 4)
        
        student = {
            'student_id': student_id,
            
            # -- Attendance --
            'attendance_rate': round(attendance_rate, 2),
            'days_present': int(attendance_rate * 0.6), # assuming 60 days term
            'days_absent': int((100 - attendance_rate) * 0.6),
            'consecutive_absences': 0 if attendance_rate > 80 else np.random.randint(1, 5),

            # -- Performance --
            'avg_score': round(avg_score, 2),
            'min_score': round(scores.min(), 2),
            'max_score': round(scores.max(), 2),
            'score_std': round(scores.std(), 2),
            'score_trend': round(trend, 2),
            'assessment_count': num_assessments,

            # -- Engagement & Voice (The "AI" part) --
            'participation_score': round(participation_score, 2),
            'voice_tone_score': round(voice_tone, 2), # 0-10
            'question_frequency': question_freq,
            'behavioral_score': round(behavior_score, 2), # 0-10
            'assignment_completion_rate': round(min(100, engagement_base + 10), 2),
            'class_interaction': round(engagement_base, 2),

            # -- Learning Gaps --
            'identified_gaps_count': weak_topics_count,
            'gap_severity_avg': round(np.random.uniform(5, 9), 2) if weak_topics_count > 0 else 0,

            # -- Metadata --
            'persona': persona['name'], # Helpful for debugging
            'risk_level': risk_level
        }

        students.append(student)

    df = pd.DataFrame(students)
    
    # Save
    output_file = os.path.join(output_dir, 'training_dataset.csv')
    df.to_csv(output_file, index=False)

    print(f"\n✓ Generated {num_students} student records with distinct personas")
    print(f"✓ Saved to: {output_file}")
    
    print("\n📊 Persona Distribution:")
    print(df['persona'].value_counts())
    
    print("\n📊 Risk Distribution:")
    print(df['risk_level'].value_counts())

    print("\n✅ Data ready! Now run: npm run ml:train")

if __name__ == '__main__':
    generate_sample_training_data()
