#!/bin/bash
# ML Environment Setup Script
# Prepares the environment for ML analytics

set -e

echo "=========================================="
echo "EduPilot ML - Environment Setup"
echo "=========================================="
echo ""

# Check Python version
echo "Checking Python version..."
python3 --version

PYTHON_VERSION=$(python3 -c 'import sys; print(".".join(map(str, sys.version_info[:2])))')
REQUIRED_VERSION="3.8"

if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$PYTHON_VERSION" | sort -V | head -n1)" != "$REQUIRED_VERSION" ]; then 
    echo "✗ Python 3.8 or higher is required"
    exit 1
fi

echo "✓ Python version OK"
echo ""

# Create virtual environment
if [ -d "venv" ]; then
    echo "Virtual environment already exists"
else
    echo "Creating virtual environment..."
    python3 -m venv venv
    echo "✓ Virtual environment created"
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Upgrade pip
echo "Upgrading pip..."
pip install --upgrade pip

# Install dependencies
echo "Installing ML dependencies..."
pip install -r ai/requirements.txt

echo ""
echo "✓ Dependencies installed"

# Create model directories
echo ""
echo "Creating model directories..."
mkdir -p ai/models/saved
mkdir -p ai/logs

echo "✓ Directories created"

# Check environment variables
echo ""
echo "Checking environment variables..."

if [ -f ".env" ]; then
    echo "✓ .env file found"
    
    # Check required variables
    if grep -q "NEXT_PUBLIC_SUPABASE_URL" .env && grep -q "SUPABASE_SERVICE_ROLE_KEY" .env; then
        echo "✓ Database configuration found"
    else
        echo "⚠️  WARNING: Database environment variables not configured"
        echo "   Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env"
    fi
else
    echo "⚠️  WARNING: .env file not found"
    echo "   Please copy .env.example to .env and configure"
fi

echo ""
echo "=========================================="
echo "✓ ML Environment Setup Complete!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Configure .env file with database credentials"
echo "2. Run initial training: npm run ml:train"
echo "3. Start ML service: npm run ml:serve"
echo ""
