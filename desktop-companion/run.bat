@echo off
title ScrollUp Desktop Companion
echo Starting ScrollUp Desktop Companion...
echo (Always-on-top floating button for Chrome, Edge, PDFs, and all native apps)
python scrollup_companion.py
if %ERRORLEVEL% NEQ 0 (
    echo Python is required to run the companion.
    pause
)
