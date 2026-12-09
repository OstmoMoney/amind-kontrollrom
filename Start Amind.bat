@echo off
rem Amind 2.0 — dobbeltklikk for å starte agent-byen.
title Amind 2.0
cd /d "%~dp0"

echo.
echo   Starter Amind 2.0 ...
echo   La dette vinduet staa aapent. Lukk det for aa stoppe.
echo.

rem Aapne nettleseren naar serveren er oppe (2 sek etter).
start "" /b cmd /c "timeout /t 2 >nul & start """" http://localhost:4310"

rem Start serveren (holder vinduet aapent).
node server.mjs

echo.
echo   Amind stoppet. Trykk en tast for aa lukke.
pause >nul
