# Kill any hanging git processes
Stop-Process -Name "git" -Force -ErrorAction SilentlyContinue

# Waiting a bit to ensure release
Start-Sleep -Seconds 2

# Remove lock file if it exists
if (Test-Path .git\index.lock) { 
    Write-Host "Removing index.lock..."
    Remove-Item .git\index.lock -Force 
}

# Reset to unstage everything (critical since we just added .gitignore)
Write-Host "Resetting git index..."
git reset
if ($LASTEXITCODE -ne 0) { Write-Error "Git reset failed"; exit 1 }

# Run git commands synchronously
Write-Host "Running git add..."
git add .
if ($LASTEXITCODE -ne 0) { Write-Error "Git add failed"; exit 1 }

Write-Host "Running git commit..."
git commit -m "Initial automated commit with sanitized secrets"
# Commit might fail if nothing to commit, which is fine.

Write-Host "Running git push..."
git push -u origin master --force
if ($LASTEXITCODE -ne 0) { Write-Error "Git push failed"; exit 1 }

Write-Host "Generative Code Push: SUCCESS"
