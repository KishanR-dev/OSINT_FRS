@echo off
echo Starting OSINT FRS Backend...
cd backend
set PYTHONPATH=%cd%
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
pause
