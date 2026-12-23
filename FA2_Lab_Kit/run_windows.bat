@echo off
REM run_windows.bat - run the FA-2 kit inside WSL2 (Ubuntu) on Windows 10/11
REM One-time:  wsl --install -d Ubuntu-24.04   (admin PowerShell, reboot, create a user)
REM             run_windows.bat install
REM Then:       run_windows.bat all            run_windows.bat ess failure --nam
cd /d "%~dp0"
if /I "%~1"=="install" (
    wsl bash ./install_ns2.sh
    goto :eof
)
wsl bash ./run.sh %*
