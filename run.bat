@echo off
setlocal
cd /d "%~dp0"

echo ==========================================
echo   Tejelodia - Iniciando Frontend y API
echo ==========================================

if exist "..\tejelodia-fastapi\app\main.py" (
  echo [1/2] Iniciando backend FastAPI en puerto 8000...
  pushd "..\tejelodia-fastapi"
  if not exist ".venv\Scripts\python.exe" (
    python -m venv .venv
    .venv\Scripts\pip install -r requirements.txt
  )
  start "Tejelodia FastAPI" cmd /k ".venv\Scripts\uvicorn.exe app.main:app --host 0.0.0.0 --port 8000"
  popd
)

echo [2/2] Iniciando frontend React (Vite)...
if not exist "node_modules" (
  call npm install
)

start "" "http://localhost:5173"
call npm run dev
