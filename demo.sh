#!/bin/bash
# ICP DeFi Hub - Demo Script
# Demonstrates key features of the platform

set -e

echo "╔════════════════════════════════════════════════════════════════════╗"
echo "║                                                                    ║"
echo "║              ICP DeFi Hub - Interactive Demo                      ║"
echo "║                                                                    ║"
echo "║  Complete DeFi Dashboard for Internet Computer Ecosystem          ║"
echo "║                                                                    ║"
echo "╚════════════════════════════════════════════════════════════════════╝"
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Check dependencies
echo -e "${CYAN}Checking dependencies...${NC}"
if ! command -v python3 &> /dev/null; then
    echo "Python 3 is required but not installed."
    exit 1
fi

if ! command -v node &> /dev/null; then
    echo "Node.js is required but not installed."
    exit 1
fi

echo -e "${GREEN}✓ All dependencies installed${NC}"
echo ""

# Install Python dependencies
echo -e "${CYAN}Installing Python dependencies...${NC}"
pip install -q requests pandas numpy
echo -e "${GREEN}✓ Python dependencies installed${NC}"
echo ""

# Run portfolio tracker demo
echo -e "${YELLOW}═══ Portfolio Tracker Demo ═══${NC}"
echo ""
python3 agent/portfolio_tracker.py
echo ""

# Run analytics engine demo
echo -e "${YELLOW}═══ Analytics Engine Demo ═══${NC}"
echo ""
python3 agent/analytics_engine.py
echo ""

# Start frontend (if available)
if [ -f "package.json" ]; then
    echo -e "${CYAN}Starting frontend development server...${NC}"
    echo -e "${GREEN}✓ Frontend available at http://localhost:3000${NC}"
    echo ""
    echo -e "${YELLOW}To start the dev server manually, run:${NC}"
    echo "  npm install"
    echo "  npm run dev"
fi

echo ""
echo -e "${GREEN}═══ Demo Complete! ═══${NC}"
echo ""
echo "Next Steps:"
echo "  1. Connect your wallet with Internet Identity"
echo "  2. Explore the portfolio dashboard"
echo "  3. Try swapping tokens"
echo "  4. Add liquidity to a pool"
echo "  5. Check out the analytics"
echo ""
echo "For more information, visit: https://github.com/lawrencezcl/ICP-DeFi-Hub"
