# Run backend using the project venv (no manual activate needed)
$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot
$Python = Join-Path $Root "venv\Scripts\python.exe"

if (-not (Test-Path $Python)) {
    Write-Host "venv not found. Run: .\setup.ps1" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path (Join-Path $Root ".env"))) {
    Write-Host "Missing .env - copy .env.example to .env and set GROQ_API_KEY" -ForegroundColor Yellow
}

Set-Location (Join-Path $Root "backend")
& $Python -m uvicorn app.main:app --reload --port 8000
