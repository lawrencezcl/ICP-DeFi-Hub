@echo off
REM ICP DeFi Hub - Demo Script (Windows)
REM Demonstrates key features of the platform

echo.
echo ╔════════════════════════════════════════════════════════════════════╗
echo ║                                                                    ║
echo ║              ICP DeFi Hub - Interactive Demo                      ║
echo ║                                                                    ║
echo ║  Complete DeFi Dashboard for Internet Computer Ecosystem          ║
echo ║                                                                    ║
echo ╚════════════════════════════════════════════════════════════════════╝
echo.

REM Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo Python 3 is required but not installed.
    pause
    exit /b 1
)

echo [94mInstalling Python dependencies...[0m
pip install -q requests pandas numpy
echo [92m✓ Python dependencies installed[0m
echo.

REM Run portfolio tracker demo
echo [93m═══ Portfolio Tracker Demo ═══[0m
echo.
python agent\portfolio_tracker.py
echo.

REM Run analytics engine demo
echo [93m═══ Analytics Engine Demo ═══[0m
echo.
python agent\analytics_engine.py
echo.

echo [92m═══ Demo Complete! ═══[0m
echo.
echo Next Steps:
echo   1. Connect your wallet with Internet Identity
echo   2. Explore the portfolio dashboard
echo   3. Try swapping tokens
echo   4. Add liquidity to a pool
echo   5. Check out the analytics
echo.
echo For more information, visit: https://github.com/lawrencezcl/ICP-DeFi-Hub
echo.
pause
