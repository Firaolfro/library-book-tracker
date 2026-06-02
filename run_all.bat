@echo off
title Library Book Tracker Launcher

echo =================================================
echo   Library Book Tracker
echo   Component-Based Development Project
echo =================================================
echo.

:: Step 1: Compile Java
echo [1/3] Compiling Java Book Component...
cd /d "%~dp0book-component"
javac -encoding UTF-8 Book.java BookCatalog.java BookFactory.java BookServer.java
if %errorlevel% neq 0 (
    echo [ERROR] Java compilation failed.
    pause
    exit /b 1
)
echo      Done!

:: Step 2: Start Java server
echo [2/3] Starting Book Catalog (Java) on port 8081...
start "Book Catalog - Java :8081" cmd /k "java BookServer"
timeout /t 2 /nobreak > nul

:: Step 3: Start Node.js server
echo [3/3] Starting Search Service (Node.js) on port 8082...
cd /d "%~dp0borrow-component"
start "Search Service - Node.js :8082" cmd /k "node borrow_server.js"
timeout /t 2 /nobreak > nul

:: Open Dashboard
echo Opening Library Dashboard...
start "" "%~dp0library-ui\index.html"

echo.
echo All components started!
pause
