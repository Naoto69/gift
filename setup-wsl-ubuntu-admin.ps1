#Requires -RunAsAdministrator
$ErrorActionPreference = 'Continue'
Write-Host '=== Virtual Machine Platform ==='
dism.exe /online /enable-feature /featurename:VirtualMachinePlatform /all /norestart
Write-Host '=== Windows Subsystem for Linux ==='
dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart
Write-Host '=== Hypervisor launch type ==='
bcdedit.exe /set hypervisorlaunchtype auto 2>$null
Write-Host '=== WSL default version 2 ==='
wsl.exe --set-default-version 2
Write-Host '=== WSL update ==='
wsl.exe --update
Write-Host '=== Distros ==='
wsl.exe -l -v
Write-Host ''
Write-Host 'If no Ubuntu: reboot PC, then run: wsl --install -d Ubuntu'
Write-Host 'Or: ubuntu2404.exe (from Start menu) once after reboot.'
Read-Host 'Press Enter to close'
