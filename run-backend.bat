@echo off
REM Double-click in Explorer to start the Django dev server.
cd /d "%~dp0backend" || exit /b 1

if not exist "venv\Scripts\python.exe" (
  echo No venv found - creating one...
  python -m venv venv
  venv\Scripts\python.exe -m pip install --upgrade pip
  venv\Scripts\python.exe -m pip install -r requirements.txt
)

echo Starting backend (manage.py runserver) in %cd%
venv\Scripts\python.exe manage.py runserver
pause
