@echo off
echo Finding process using port 5000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5000 ^| findstr LISTENING') do (
    echo Stopping process %%a...
    taskkill /PID %%a /F
    echo Process stopped! Port 5000 is now free.
    goto :done
)
echo No process found using port 5000.
:done
pause
