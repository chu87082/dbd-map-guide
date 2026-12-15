@echo off
cd /d "%~dp0"
where node >nul 2>&1
if %errorlevel%==0 (
  node "%~dp0tools\serve.mjs"
  goto :eof
)
echo 没有检测到 Node.js，改用 Windows 自带的 PowerShell 开局域网。
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\serve.ps1"
