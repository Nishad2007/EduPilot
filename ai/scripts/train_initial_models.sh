#!/bin/bash
# Initial Model Training Script
# Run this once to train ML models on historical data

set -e

echo "=========================================="
echo "EduPilot ML - Initial Model Training"
echo "=========================================="
echo ""

# Check if Python virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install dependencies
echo "Installing dependencies..."
pip install -r ai/requirements.txt

# Check database connection
echo ""
echo "Checking database connection..."
python3 -c "from ai.database import MLDatabase; db = MLDatabase(); print('✓ Database connection successful')"

# Run training
echo ""
echo "Starting model training..."
python3 -m ai.training.trainer

echo ""
echo "=========================================="
echo "✓ Model training completed!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Start ML service: python3 -m ai.start_ml_service"
echo "2. Start Next.js app: npm run dev"
echo ""
