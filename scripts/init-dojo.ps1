<#
.SYNOPSIS
    Initializes dojo task tracking files.
#>
$tasksDir = Join-Path $PSScriptRoot "..\tasks"
if (-not (Test-Path $tasksDir)) { New-Item -ItemType Directory -Path $tasksDir -Force | Out-Null }

$todoFile = Join-Path $tasksDir "todo.md"
if (-not (Test-Path $todoFile)) {
    "# TODO

- [ ] (no tasks yet)" | Set-Content -Path $todoFile -Encoding UTF8
    Write-Host "Created tasks/todo.md"
}

$lessonsFile = Join-Path $tasksDir "lessons.md"
if (-not (Test-Path $lessonsFile)) {
    "# Lessons Learned

_No lessons yet._" | Set-Content -Path $lessonsFile -Encoding UTF8
    Write-Host "Created tasks/lessons.md"
}

Write-Host "Dojo initialization complete."
