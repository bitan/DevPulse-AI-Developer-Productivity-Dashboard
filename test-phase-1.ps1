# Phase 1 Testing Script (PowerShell for Windows)
# Automated checks for backend and basic frontend functionality

$ErrorActionPreference = "Continue"

Write-Host "🧪 DevPulse Phase 1 Testing" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

# Test counters
$TestsPassed = 0
$TestsFailed = 0

# Helper functions
function Pass([string]$message) {
    Write-Host "✅ $message" -ForegroundColor Green
    $script:TestsPassed++
}

function Fail([string]$message) {
    Write-Host "❌ $message" -ForegroundColor Red
    $script:TestsFailed++
}

function Info([string]$message) {
    Write-Host "ℹ️  $message" -ForegroundColor Blue
}

function Warning([string]$message) {
    Write-Host "⚠️  $message" -ForegroundColor Yellow
}

# Part 1: Check Configuration
Write-Host ""
Write-Host "📋 Part 1: Configuration Checks" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

# Check root .env
if (Test-Path ".env") {
    $content = Get-Content ".env" -Raw
    if ($content -match "VITE_API_URL") {
        Pass "Root .env exists and has VITE_API_URL"
    } else {
        Fail "Root .env missing VITE_API_URL"
    }
} else {
    Fail "Root .env not found"
}

# Check Firebase keys NOT in root .env
$content = Get-Content ".env" -ErrorAction SilentlyContinue
if ($content -match "FIREBASE_API_KEY|FIREBASE_PROJECT_ID") {
    Fail "Firebase keys found in root .env (should be removed!)"
} else {
    Pass "No Firebase keys in root .env (correct)"
}

# Check server .env
if (Test-Path "server\.env") {
    $content = Get-Content "server\.env" -Raw
    if ($content -match "FIREBASE_PROJECT_ID") {
        Pass "Server .env has FIREBASE_PROJECT_ID"
    } else {
        Fail "Server .env missing FIREBASE_PROJECT_ID"
    }
} else {
    Fail "Server .env not found"
}

# Part 2: Check Dependencies
Write-Host ""
Write-Host "📦 Part 2: Dependency Checks" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

if (Test-Path "node_modules") {
    Pass "node_modules exists"
} else {
    Warning "node_modules not found, run: npm install"
}

if (Test-Path "server\node_modules") {
    Pass "server\node_modules exists"
} else {
    Warning "server\node_modules not found, run: cd server && npm install"
}

# Part 3: Check File Structure
Write-Host ""
Write-Host "🗂️  Part 3: File Structure Checks" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

$files = @(
    "src\context\AuthContext.tsx",
    "src\lib\api.ts",
    "src\lib\errorLogger.ts",
    "src\components\ErrorBoundary.tsx",
    "src\hooks\useLogs.ts",
    "src\hooks\usePolling.ts",
    "server\src\index.ts",
    "server\src\routes\auth.ts",
    "server\src\routes\logs.ts"
)

foreach ($file in $files) {
    if (Test-Path $file) {
        Pass "$file exists"
    } else {
        Fail "$file missing"
    }
}

# Part 4: Port Check
Write-Host ""
Write-Host "🌐 Part 4: Port Availability" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

$port3001 = Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue
if ($null -eq $port3001) {
    Pass "Port 3001 available (backend)"
} else {
    Warning "Port 3001 in use (backend may be running)"
}

$port5173 = Get-NetTCPConnection -LocalPort 5173 -ErrorAction SilentlyContinue
if ($null -eq $port5173) {
    Pass "Port 5173 available (frontend)"
} else {
    Warning "Port 5173 in use (frontend may be running)"
}

# Part 5: Git Status
Write-Host ""
Write-Host "📝 Part 5: Git Status" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

if (Test-Path ".git") {
    # Check if .env files are ignored
    if (Test-Path ".gitignore") {
        $content = Get-Content ".gitignore" -Raw
        if ($content -match "\.env") {
            Pass ".env files are ignored"
        } else {
            Warning ".env files should be in .gitignore"
        }
    }
} else {
    Info "Not a git repository"
}

# Summary
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "📊 Test Summary" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "Passed: $TestsPassed" -ForegroundColor Green
Write-Host "Failed: $TestsFailed" -ForegroundColor Red

if ($TestsFailed -eq 0) {
    Write-Host ""
    Write-Host "✅ All checks passed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📌 Next Steps:" -ForegroundColor Cyan
    Write-Host "1. Start backend: cd server ; npm run dev"
    Write-Host "2. Start frontend: npm run dev:frontend"
    Write-Host "3. Open http://localhost:5173 in browser"
    Write-Host "4. Follow TESTING_PHASE_1.md for manual tests"
} else {
    Write-Host ""
    Write-Host "❌ Some checks failed" -ForegroundColor Red
    Write-Host ""
    Write-Host "📌 Fix Issues:" -ForegroundColor Cyan
    Write-Host "- Review failed checks above"
    Write-Host "- Run: npm install (in root)"
    Write-Host "- Run: cd server ; npm install"
    Write-Host "- Configure .env files"
}
