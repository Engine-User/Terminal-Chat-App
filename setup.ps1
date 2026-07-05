# Run from project root: .\setup.ps1
$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot

Write-Host "Creating Python venv..."
if (Test-Path (Join-Path $Root "venv")) {
    Remove-Item -Recurse -Force (Join-Path $Root "venv")
}
python -m venv (Join-Path $Root "venv")

$Python = Join-Path $Root "venv\Scripts\python.exe"
$Activate = Join-Path $Root "venv\Scripts\Activate.ps1"

if (-not (Test-Path $Activate)) {
    Write-Host "ERROR: venv is broken (Activate.ps1 missing). Try: python -m venv venv" -ForegroundColor Red
    exit 1
}

Write-Host "Installing backend dependencies..."
& $Python -m pip install --upgrade pip
& $Python -m pip install -r (Join-Path $Root "backend\requirements.txt")

Write-Host "Installing frontend dependencies..."
Push-Location (Join-Path $Root "frontend")
npm install
Pop-Location

if (-not (Test-Path (Join-Path $Root ".env"))) {
    Copy-Item (Join-Path $Root ".env.example") (Join-Path $Root ".env")
    Write-Host "Created .env from .env.example — add your GROQ_API_KEY" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Setup complete." -ForegroundColor Green
Write-Host ""
Write-Host "Start backend (easiest):"
Write-Host "  .\run-backend.ps1"
Write-Host ""
Write-Host "Or activate venv in PowerShell:"
Write-Host "  .\venv\Scripts\Activate.ps1"
Write-Host "  cd backend"
Write-Host "  uvicorn app.main:app --reload --port 8000"
Write-Host ""
Write-Host "Start frontend:"
Write-Host "  .\run-frontend.ps1"
