$logFile = "push_log.txt"
Start-Transcript -Path $logFile -Force

Write-Host "--- STATUS BEFORE ---"
git status

Write-Host "--- ADDING ALL ---"
git add -A
if ($LASTEXITCODE -ne 0) { Write-Error "Git Add Failed" }

Write-Host "--- COMMITTING ---"
git commit -m "Final Manual Force Push"
# Ignore exit code here, might be nothing to commit

Write-Host "--- PUSHING ---"
git push origin master --force
if ($LASTEXITCODE -ne 0) { Write-Error "Git Push Failed" }

Write-Host "--- STATUS AFTER ---"
git status

Stop-Transcript
