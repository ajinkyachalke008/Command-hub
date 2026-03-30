@echo off
REM ════════════════════════════════════════════════════
REM   INTELOPS — Windows Quick Start
REM ════════════════════════════════════════════════════

echo.
echo   ██╗███╗   ██╗████████╗███████╗██╗      ██████╗ ██████╗ ███████╗
echo   ██║████╗  ██║╚══██╔══╝██╔════╝██║     ██╔═══██╗██╔══██╗██╔════╝
echo   ██║██╔██╗ ██║   ██║   █████╗  ██║     ██║   ██║██████╔╝███████╗
echo   ██║██║╚██╗██║   ██║   ██╔══╝  ██║     ██║   ██║██╔═══╝ ╚════██║
echo   ██║██║ ╚████║   ██║   ███████╗███████╗╚██████╔╝██║     ███████║
echo   ╚═╝╚═╝  ╚═══╝   ╚═╝   ╚══════╝╚══════╝ ╚═════╝ ╚═╝     ╚══════╝
echo.
echo   Geopolitical Intelligence Operations Environment
echo   Meta PyTorch OpenEnv Hackathon Submission
echo ════════════════════════════════════════════════════
echo.

echo [1/3] Installing frontend dependencies...
cd frontend
call npm install
cd ..

echo.
echo [2/3] Installing Python dependencies...
pip install stable-baselines3[extra] pytest httpx aiokafka torch fastapi uvicorn 2>nul

echo.
echo [3/3] Launching Docker platform...
docker compose up --build -d

echo.
echo ════════════════════════════════════════════════════
echo   INTELOPS DEPLOYED SUCCESSFULLY
echo ════════════════════════════════════════════════════
echo.
echo   Dashboard:    http://localhost:3000
echo   Gateway API:  http://localhost:8000
echo   Grafana:      http://localhost:3001
echo   TensorBoard:  http://localhost:6006
echo   WorldMonitor: http://localhost:8003
echo   MiroFish:     http://localhost:8006
echo.
echo   To trigger the demo scenario:
echo     python scripts\trigger_scenario.py
echo.
echo   To start RL training:
echo     python scripts\train_agent.py --timesteps 50000
echo.
pause
