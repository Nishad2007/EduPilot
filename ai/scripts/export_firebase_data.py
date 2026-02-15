#!/usr/bin/env python3
"""
Export Firebase Firestore Data to CSV for ML Training
Use this to create training datasets from your Firebase database
"""
import os

from ai.database_firebase import FirebaseMLDatabase
import pandas as pd
from datetime import datetime


def export_training_data(output_dir='ai/training_data'):
    """Export Firebase data to CSV files for offline training"""
    
    print("=" * 60)
    print("🔥 FIREBASE DATA EXPORT FOR ML TRAINING")
    print("=" * 60)
    
    # Create output directory
    os.makedirs(output_dir, exist_ok=True)
    
    try:
        # Initialize Firebase connection
        db = FirebaseMLDatabase()
        
        # Export full training dataset
        print("\n📊 Exporting consolidated training dataset...")
        df = db.get_training_data()
        
        if df.empty:
            print("❌ No training data available!")
            print("\nMake sure you have:")
            print("  - Students in 'students' collection")
            print("  - Assessment results in 'assessment_results' collection")
            print("  - Attendance records in 'attendance' collection")
            return
        
        # Save consolidated file
        output_file = os.path.join(output_dir, 'training_dataset.csv')
        df.to_csv(output_file, index=False)
        print(f"✓ Saved to: {output_file}")
        print(f"✓ Total records: {len(df)}")
        print(f"✓ Features: {len(df.columns)}")
        
        # Display sample
        print("\n📋 Sample data (first 3 rows):")
        print(df.head(3))
        
        # Feature summary
        print("\n📊 Feature summary:")
        print(df.describe())
        
        # Data quality check
        print("\n🔍 Data quality:")
        missing = df.isnull().sum()
        if missing.sum() > 0:
            print(f"⚠️  Missing values detected:")
            print(missing[missing > 0])
        else:
            print("✓ No missing values")
        
        # Save metadata
        metadata = {
            'export_date': datetime.now().isoformat(),
            'total_students': len(df),
            'features': list(df.columns),
            'data_quality': {
                'missing_values': missing.to_dict(),
                'duplicates': df.duplicated().sum()
            }
        }
        
        metadata_file = os.path.join(output_dir, 'export_metadata.json')
        import json
        with open(metadata_file, 'w') as f:
            json.dump(metadata, f, indent=2)
        
        print(f"\n✓ Export complete! Files saved to: {output_dir}")
        print(f"\nYou can now train models using:")
        print(f"  export ML_DATABASE_TYPE=csv")
        print(f"  npm run ml:train")
        
    except Exception as e:
        print(f"\n❌ Export failed: {e}")
        import traceback
        traceback.print_exc()


def export_raw_collections(output_dir='ai/training_data/raw'):
    """Export raw Firebase collections (alternative format)"""
    
    print("\n📦 Exporting raw collections...")
    os.makedirs(output_dir, exist_ok=True)
    
    try:
        db = FirebaseMLDatabase()
        
        # Export students
        students_ref = db.db.collection('students')
        students = [{'id': doc.id, **doc.to_dict()} for doc in students_ref.stream()]
        pd.DataFrame(students).to_csv(f'{output_dir}/students.csv', index=False)
        print(f"✓ Exported {len(students)} students")
        
        # Export attendance
        attendance_ref = db.db.collection('attendance')
        attendance = [doc.to_dict() for doc in attendance_ref.stream()]
        pd.DataFrame(attendance).to_csv(f'{output_dir}/attendance.csv', index=False)
        print(f"✓ Exported {len(attendance)} attendance records")
        
        # Export assessments
        assessments_ref = db.db.collection('assessment_results')
        assessments = [doc.to_dict() for doc in assessments_ref.stream()]
        pd.DataFrame(assessments).to_csv(f'{output_dir}/assessments.csv', index=False)
        print(f"✓ Exported {len(assessments)} assessment results")
        
        # Export engagement
        engagement_ref = db.db.collection('engagement_metrics')
        engagement = [doc.to_dict() for doc in engagement_ref.stream()]
        if engagement:
            pd.DataFrame(engagement).to_csv(f'{output_dir}/engagement.csv', index=False)
            print(f"✓ Exported {len(engagement)} engagement records")
        
        print(f"\n✓ Raw collections saved to: {output_dir}")
        
    except Exception as e:
        print(f"❌ Raw export failed: {e}")


if __name__ == '__main__':
    import argparse
    
    parser = argparse.ArgumentParser(description='Export Firebase data for ML training')
    parser.add_argument('--output', '-o', default='ai/training_data',
                       help='Output directory (default: ai/training_data)')
    parser.add_argument('--raw', action='store_true',
                       help='Also export raw collections')
    
    args = parser.parse_args()
    
    # Export consolidated dataset
    export_training_data(args.output)
    
    # Export raw collections if requested
    if args.raw:
        export_raw_collections(f'{args.output}/raw')
    
    print("\n✅ Done!")
