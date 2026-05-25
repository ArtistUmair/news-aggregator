@echo off
title News Aggregator Dev Server
cd /d "%~dp0"
set "PATH=C:\Program Files\nodejs;%PATH%"

echo Starting News Aggregator...
echo Project: %CD%
echo.
echo Node:
where node
node -v
echo.
echo NPM:
where npm
call npm -v
echo.

call npm run dev

echo.
echo The server stopped. Read the message above to see why.
pause
