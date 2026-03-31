# kill-port.ps1
# Script to kill process using port 5000

Write-Host "Finding process using port 5000..." -ForegroundColor Yellow

$process = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique

if ($process) {
    Write-Host "Found process ID: $process" -ForegroundColor Red
    Stop-Process -Id $process -Force
    Write-Host "Process stopped! Port 5000 is now free." -ForegroundColor Green
    Start-Sleep -Seconds 1
} else {
    Write-Host "No process found using port 5000." -ForegroundColor Green
}
