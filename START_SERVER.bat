@echo off
echo ════════════════════════════════════════════════════════
echo 🎬 WatchBox - Starting Local Server
echo ════════════════════════════════════════════════════════
echo.
echo 🔍 Finding your IP address...
echo.

for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4 Address"') do (
    set IP=%%a
    goto :found
)

:found
echo ✅ Your Local IP:%IP%
echo.
echo 🌐 Server will be accessible at:
echo    http:%IP%:8000
echo.
echo ════════════════════════════════════════════════════════
echo 📱 SHARE THIS WITH YOUR FRIENDS:
echo    http:%IP%:8000
echo ════════════════════════════════════════════════════════
echo.
echo ⚠️  Keep this window OPEN while friends are using the site!
echo 🛑 To stop the server: Press Ctrl+C
echo.
echo ════════════════════════════════════════════════════════
echo 🚀 Starting server...
echo ════════════════════════════════════════════════════════
echo.

python -m http.server 8000

pause

