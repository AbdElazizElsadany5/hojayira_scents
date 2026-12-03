@echo off
title Hojayira Scents - Full Stack Launcher
echo Starting Hojayira Scents Backend (Node.js + Express + MongoDB)...
start "Hojayira Backend (Port 5000)" cmd /k "cd /d d:\Hojayira\backend && node server.js"
timeout /t 2 /nobreak >nul
echo Starting Hojayira Scents Frontend (React + Tailwind - Port 5173)...
start "Hojayira Frontend (Port 5173)" cmd /k "cd /d d:\Hojayira\frontend && npm run dev"
timeout /t 3 /nobreak >nul
start http://localhost:5173
