@echo off
title Sejong LifeFit AI Launcher
echo ====================================================================
echo   Sejong LifeFit AI -- 세종특별자치시 맞춤형 생활권 플랫폼 구동기
echo ====================================================================
echo.
echo 1. 백엔드 가상환경(venv) 및 Uvicorn 서버 구동을 시작합니다...
cd "%~dp0backend"
set PYTHONPATH=.

:: Launch uvicorn server in a separate background command window
start "Sejong LifeFit AI Backend" cmd /k "venv\Scripts\uvicorn app.main:app --port 8000"

echo.
echo 2. 서버 안정화를 위해 3초 대기 후 브라우저를 실행합니다...
timeout /t 3 /nobreak > nul

echo.
echo 3. 로컬 브라우저에서 플랫폼을 실행합니다...
start http://localhost:8000

echo.
echo ====================================================================
echo   [구동 완료] 브라우저 화면에서 분석과 시뮬레이션을 즐겨보세요!
echo   * 서버를 종료하려면 백엔드(CMD) 창을 닫거나 Ctrl+C를 입력하세요.
echo ====================================================================
echo.
pause
