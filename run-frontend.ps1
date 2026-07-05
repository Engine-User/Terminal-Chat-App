# Run frontend dev server
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "frontend")
npm run dev
