#!/bin/bash

# Attendance System - Complete Setup Script
# This script installs all dependencies for both backend and frontend

echo "=========================================="
echo "Attendance System - Setup"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running from project root
if [ ! -d "backend" ] || [ ! -d "frontend" ]; then
    echo -e "${RED}Error: Please run this script from the project root directory${NC}"
    exit 1
fi

# ==================== BACKEND SETUP ====================
echo -e "${YELLOW}[1/3] Setting up Backend (Python Dependencies)...${NC}"
echo ""

cd backend

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install Python dependencies
echo "Installing Python packages..."
pip install --upgrade pip
pip install -r requirements.txt

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Backend dependencies installed successfully${NC}"
else
    echo -e "${RED}✗ Failed to install backend dependencies${NC}"
    exit 1
fi

echo ""

# Return to project root
cd ..

# ==================== FRONTEND SETUP ====================
echo -e "${YELLOW}[2/3] Setting up Frontend (Node.js Dependencies)...${NC}"
echo ""

cd frontend

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}Error: Node.js is not installed. Please install Node.js first.${NC}"
    exit 1
fi

# Install npm dependencies
echo "Installing npm packages..."
npm install

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Frontend dependencies installed successfully${NC}"
else
    echo -e "${RED}✗ Failed to install frontend dependencies${NC}"
    exit 1
fi

echo ""

# Return to project root
cd ..

# ==================== FINAL SETUP ====================
echo -e "${YELLOW}[3/3] Final Setup Tasks...${NC}"
echo ""

# Check if Silent-Face-Anti-Spoofing is cloned
if [ ! -d "backend/resources/Silent-Face-Anti-Spoofing" ]; then
    echo "Cloning Silent-Face-Anti-Spoofing repository..."
    cd backend
    mkdir -p resources
    git clone https://github.com/minivision-ai/Silent-Face-Anti-Spoofing.git resources/Silent-Face-Anti-Spoofing
    cd ..
    echo -e "${GREEN}✓ Anti-spoofing models downloaded${NC}"
else
    echo -e "${GREEN}✓ Anti-spoofing models already present${NC}"
fi

echo ""
echo "=========================================="
echo -e "${GREEN}✓ Setup Complete!${NC}"
echo "=========================================="
echo ""
echo "Next Steps:"
echo ""
echo "1. Configure database settings in backend/backend/settings.py"
echo "2. Run migrations:"
echo "   cd backend"
echo "   source venv/bin/activate"
echo "   python manage.py migrate"
echo ""
echo "3. Start the servers:"
echo "   Backend:  cd backend && python manage.py runserver"
echo "   Frontend: cd frontend && npm start"
echo ""
echo "Or use the start.sh script (if available)"
echo ""
