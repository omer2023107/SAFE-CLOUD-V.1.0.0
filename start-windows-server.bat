@echo off
cd /d "%~dp0"
echo Starting SAFE CLOUD on Windows Server / Windows -> http://127.0.0.1:8080
echo Default Manager Login: admin@safecloud.local / SafeCloud#2026
python server.py
pause
