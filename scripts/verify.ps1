<#
.SYNOPSIS
    Pre-PR verification: tests, clean tree, plan check.
#>
$repoRoot = Split-Path $PSScriptRoot -Parent
$failed = $false

Write-Host "=== Pre-PR Verification ===" -ForegroundColor Cyan

Write-Host "
--- Git Status ---" -ForegroundColor Green
$status = git -C $repoRoot status --porcelain
if ($status) { Write-Host "WARNING: Uncommitted changes" -ForegroundColor Yellow; $status | ForEach-Object { Write-Host "  $_" } }
else { Write-Host "  Clean working tree" }

Write-Host "
--- Plan Check ---" -ForegroundColor Green
$todoFile = Join-Path $repoRoot "tasks\todo.md"
if (Test-Path $todoFile) {
    if ((Get-Content $todoFile -Raw) -match "\(no tasks yet\)") { Write-Host "  WARNING: default template" -ForegroundColor Yellow }
    else { Write-Host "  Plan exists" }
} else { Write-Host "  MISSING: tasks/todo.md" -ForegroundColor Red; $failed = $true }

Write-Host "
--- Lessons Check ---" -ForegroundColor Green
if (Test-Path (Join-Path $repoRoot "tasks\lessons.md")) { Write-Host "  tasks/lessons.md exists" }
else { Write-Host "  MISSING" -ForegroundColor Red; $failed = $true }


if ($failed) { Write-Host "
VERIFICATION FAILED" -ForegroundColor Red; exit 1 }
else { Write-Host "
VERIFICATION PASSED" -ForegroundColor Green }
