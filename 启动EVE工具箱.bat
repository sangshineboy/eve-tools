@echo off
chcp 65001 >nul
title EVE Tools Local Launcher
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found in PATH. Please install Node.js first.
  pause
  exit /b 1
)

node scripts\serve-dist.mjs
if errorlevel 1 (
  echo.
  echo Launcher exited with an error.
  pause
)
