@echo off
setlocal
 title Schola v1.5.0 Windows Build
 cd /d "%~dp0"
 echo ================================================
 echo          SCHOLA v1.5.0 - WINDOWS BUILD
 echo ================================================
 where node >nul 2>nul
 if errorlevel 1 (echo Node.js is required. Install a supported Node.js LTS release. & pause & exit /b 1)
 echo [1/4] Installing locked dependencies...
 call npm ci
 if errorlevel 1 (echo npm ci failed. Check the error above. & pause & exit /b 1)
 echo [2/4] Approving Electron's required install script...
 call npm approve-scripts electron
 if errorlevel 1 (echo Electron script approval failed. Review npm version and package-script policy. & pause & exit /b 1)
 echo [3/4] Running automated regression tests...
 call npm test
 if errorlevel 1 (echo Tests failed. Build stopped. & pause & exit /b 1)
 echo [4/4] Building Windows x64 NSIS installer...
 call npm run dist
 if errorlevel 1 (echo Windows installer build failed. Send the complete output for diagnosis. & pause & exit /b 1)
 echo.
 echo SUCCESS: dist\Schola-Setup-1.5.0.exe
 echo This is a development release until all manual smoke tests and security findings are closed.
 pause
endlocal
