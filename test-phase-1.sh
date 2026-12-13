#!/bin/bash

# Phase 1 Testing Script
# Automated checks for backend and basic frontend functionality

set -e

echo "🧪 DevPulse Phase 1 Testing"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counter
TESTS_PASSED=0
TESTS_FAILED=0

# Helper functions
pass() {
    echo -e "${GREEN}✅ $1${NC}"
    ((TESTS_PASSED++))
}

fail() {
    echo -e "${RED}❌ $1${NC}"
    ((TESTS_FAILED++))
}

info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Part 1: Check Configuration
echo ""
echo "📋 Part 1: Configuration Checks"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Check root .env
if [ -f .env ]; then
    if grep -q "VITE_API_URL" .env; then
        pass "Root .env exists and has VITE_API_URL"
    else
        fail "Root .env missing VITE_API_URL"
    fi
else
    fail "Root .env not found"
fi

# Check Firebase keys NOT in root .env
if grep -q "FIREBASE_API_KEY\|FIREBASE_PROJECT_ID" .env 2>/dev/null; then
    fail "Firebase keys found in root .env (should be removed!)"
else
    pass "No Firebase keys in root .env (correct)"
fi

# Check server .env
if [ -f server/.env ]; then
    if grep -q "FIREBASE_PROJECT_ID" server/.env; then
        pass "Server .env has FIREBASE_PROJECT_ID"
    else
        fail "Server .env missing FIREBASE_PROJECT_ID"
    fi
else
    fail "Server .env not found"
fi

# Part 2: Check Dependencies
echo ""
echo "📦 Part 2: Dependency Checks"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Check npm packages
if [ -d node_modules ]; then
    pass "node_modules exists"
else
    warning "node_modules not found, run: npm install"
fi

if [ -d server/node_modules ]; then
    pass "server/node_modules exists"
else
    warning "server/node_modules not found, run: cd server && npm install"
fi

# Part 3: Check File Structure
echo ""
echo "🗂️  Part 3: File Structure Checks"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Check key files
FILES=(
    "src/context/AuthContext.tsx"
    "src/lib/api.ts"
    "src/lib/errorLogger.ts"
    "src/components/ErrorBoundary.tsx"
    "src/hooks/useLogs.ts"
    "src/hooks/usePolling.ts"
    "server/src/index.ts"
    "server/src/routes/auth.ts"
    "server/src/routes/logs.ts"
)

for file in "${FILES[@]}"; do
    if [ -f "$file" ]; then
        pass "$file exists"
    else
        fail "$file missing"
    fi
done

# Part 4: Type Checking (if available)
echo ""
echo "🔍 Part 4: Type Checking"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if command -v tsc &> /dev/null; then
    if npx tsc --noEmit 2>/dev/null; then
        pass "TypeScript compilation successful"
    else
        warning "TypeScript errors (run: npx tsc --noEmit for details)"
    fi
else
    warning "TypeScript not found in PATH"
fi

# Part 5: Backend Port Check
echo ""
echo "🌐 Part 5: Port Availability"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Check if ports are available (Unix/Linux/Mac)
if command -v lsof &> /dev/null; then
    if ! lsof -i :3001 &>/dev/null; then
        pass "Port 3001 available (backend)"
    else
        warning "Port 3001 in use (backend may be running)"
    fi
    
    if ! lsof -i :5173 &>/dev/null; then
        pass "Port 5173 available (frontend)"
    else
        warning "Port 5173 in use (frontend may be running)"
    fi
else
    info "Cannot check ports (lsof not available)"
fi

# Part 6: Git Status
echo ""
echo "📝 Part 6: Git Status"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ -d .git ]; then
    # Check if .env files are ignored
    if grep -q "^.env" .gitignore 2>/dev/null; then
        pass ".env files are ignored"
    else
        warning ".env files should be in .gitignore"
    fi
    
    # Check if sensitive files exist in git
    if git ls-files | grep -q "\.env"; then
        fail ".env files are tracked in git (security risk!)"
    else
        pass ".env files not tracked in git"
    fi
else
    info "Not a git repository"
fi

# Summary
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 Test Summary"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "Passed: ${GREEN}${TESTS_PASSED}${NC}"
echo -e "Failed: ${RED}${TESTS_FAILED}${NC}"

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ All checks passed!${NC}"
    echo ""
    echo "📌 Next Steps:"
    echo "1. Start backend: cd server && npm run dev"
    echo "2. Start frontend: npm run dev:frontend"
    echo "3. Open http://localhost:5173 in browser"
    echo "4. Follow TESTING_PHASE_1.md for manual tests"
    exit 0
else
    echo -e "${RED}❌ Some checks failed${NC}"
    echo ""
    echo "📌 Fix Issues:"
    echo "- Review failed checks above"
    echo "- Run: npm install (in root)"
    echo "- Run: cd server && npm install"
    echo "- Configure .env files"
    exit 1
fi
