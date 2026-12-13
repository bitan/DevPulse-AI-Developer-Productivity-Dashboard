# Phase 1 Testing Guide

Complete testing checklist for all Phase 1 components.

## Prerequisites

Before testing, ensure:
- [ ] Node.js 18+ installed
- [ ] Firebase project created
- [ ] Service account JSON downloaded
- [ ] `.env` files configured (both root and server)
- [ ] No ports 3001 or 5173 in use

---

## Part 1: Setup Verification

### 1.1 Backend Configuration

```bash
cd server
cat .env
```

**Verify:**
- [ ] `FIREBASE_PROJECT_ID` is set
- [ ] `FIREBASE_PRIVATE_KEY` is set (with BEGIN/END markers)
- [ ] `FIREBASE_CLIENT_EMAIL` is set
- [ ] `FIREBASE_COLLECTION` is set
- [ ] `PORT=3001`
- [ ] `FRONTEND_URL=http://localhost:5173`

### 1.2 Frontend Configuration

```bash
cd ..
cat .env
```

**Verify:**
- [ ] `VITE_API_URL=http://localhost:3001` (or your backend URL)
- [ ] No Firebase keys present (they should be removed!)

### 1.3 Dependencies

```bash
# Check if all packages are installed
npm list --depth=0
cd server && npm list --depth=0 && cd ..
```

**Verify:**
- [ ] No red errors (missing packages)
- [ ] `express`, `cors`, `firebase-admin` in server
- [ ] `react`, `react-router-dom`, `@tanstack/react-query` in root

---

## Part 2: Backend Testing

### 2.1 Start Backend Server

```bash
cd server
npm run dev
```

**Expected output:**
```
✅ DevPulse Backend Server
📍 http://localhost:3001
🌐 Frontend: http://localhost:5173
🔧 Environment: development
```

**Verify:**
- [ ] No errors during startup
- [ ] Server listening on port 3001
- [ ] No Firebase credential errors

### 2.2 Test Health Endpoint

```bash
curl http://localhost:3001/health
```

**Expected response:**
```json
{
  "status": "ok",
  "environment": "development"
}
```

**Verify:**
- [ ] Status code 200
- [ ] Response is valid JSON
- [ ] Environment is "development"

### 2.3 Test Login Endpoint

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}' \
  -v
```

**Expected response:**
```json
{
  "user": {
    "email": "test@example.com",
    "name": "test"
  },
  "sessionId": "session_1707..."
}
```

**Verify:**
- [ ] Status code 200
- [ ] User object returned
- [ ] Session ID generated
- [ ] Response headers include `Set-Cookie` with `devpulse_session`

### 2.4 Test Session Validation

```bash
# Get session cookie from previous response
curl http://localhost:3001/api/auth/session \
  -H "Cookie: devpulse_session=YOUR_SESSION_ID" \
  -v
```

**Expected response:**
```json
{
  "user": {
    "email": "test@example.com",
    "name": "test"
  }
}
```

**Verify:**
- [ ] Status code 200
- [ ] User data returned
- [ ] No new session created (same cookie works)

### 2.5 Test Logs Endpoint

```bash
curl http://localhost:3001/api/logs \
  -H "Cookie: devpulse_session=YOUR_SESSION_ID"
```

**Expected response:**
```json
{
  "logs": [...],
  "stats": {
    "totalCommands": 0,
    "activeDays": 0,
    "topTool": "—",
    "uniqueHosts": 0
  },
  "dailyActivity": [...],
  "toolUsage": [...],
  "isLive": true,
  "error": null
}
```

**Verify:**
- [ ] Status code 200
- [ ] Response includes all required fields
- [ ] `isLive` is true (backend responding)
- [ ] No errors (error is null)

### 2.6 Test Error Handling

**Test invalid email:**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"invalid"}' \
  -v
```

**Expected:**
- [ ] Status code 400
- [ ] Error message: "Invalid email format"
- [ ] Error code: "INVALID_EMAIL"

**Test missing session:**
```bash
curl http://localhost:3001/api/auth/session
```

**Expected:**
- [ ] Status code 401
- [ ] Error message: "No active session"

---

## Part 3: Frontend Testing

### 3.1 Start Frontend Server

In a new terminal:

```bash
npm run dev:frontend
```

**Expected output:**
```
  VITE v5.4.10  ready in 234 ms

  ➜  Local:   http://localhost:5173/
  ➜  Press h to show help
```

**Verify:**
- [ ] Frontend started successfully
- [ ] No TypeScript errors
- [ ] No build warnings

### 3.2 Test Page Load

1. Open `http://localhost:5173` in browser
2. Expected: Redirect to login page

**Verify:**
- [ ] URL changed to `/login`
- [ ] Login form displayed
- [ ] No console errors

### 3.3 Test Login Flow

**Step 1: Enter Email**
1. Click email input
2. Type: `testuser@example.com`
3. Click "Continue with Email"

**Expected:**
- [ ] Loading spinner shown
- [ ] Button disabled

**After ~1 second:**
- [ ] Redirected to `/dashboard`
- [ ] User info shown in top-right corner
- [ ] No errors in console

**Verify:**
- [ ] Session cookie set (DevTools → Application → Cookies)
- [ ] Cookie name: `devpulse_session`
- [ ] Cookie HttpOnly: Yes
- [ ] Cookie Secure: No (dev) or Yes (prod)

### 3.4 Test Error Boundaries

**Method 1: Invalid Email**
1. Go back to login page
2. Enter: `notanemail`
3. Click "Continue with Email"

**Expected:**
- [ ] Error message shown: "Please enter a valid email address"
- [ ] Form not submitted
- [ ] No crash

**Verify:**
- [ ] Error is user-friendly
- [ ] Form allows retry

**Method 2: Network Error Simulation**
1. Open DevTools (F12)
2. Network tab → Throttle to "Offline"
3. Try to login

**Expected:**
- [ ] Error message shown
- [ ] Helpful error text
- [ ] No blank screen

**Verify:**
- [ ] Error boundary caught it
- [ ] User can try again after going online

### 3.5 Test Dashboard Loading

After successful login:

1. Dashboard should display
2. Wait for initial data load

**Verify:**
- [ ] Stats cards show (or loading state)
- [ ] Charts appear
- [ ] Terminal panel shows
- [ ] No loading spinner after 2 seconds

**Check Elements:**
- [ ] "Live — Backend" badge visible
- [ ] "Updated X seconds ago" shown
- [ ] No error alerts

### 3.6 Test Real-Time Updates

1. Keep dashboard open for 35 seconds
2. Watch the UI

**Expected:**
- At ~30 seconds: "Refreshing..." indicator appears briefly
- Then: "Updated 30s ago" → "Updated 0s ago" (or less)
- Charts/stats may update with new data

**Verify:**
- [ ] No page reload
- [ ] Smooth data refresh
- [ ] No console errors

**Check Network Tab:**
- [ ] See `/api/logs` request at 0s
- [ ] See `/api/logs` request at ~30s
- [ ] Status 200 for all requests

### 3.7 Test Session Persistence

1. Dashboard open
2. Reload page (F5)

**Expected:**
- [ ] No redirect to login
- [ ] User info still visible
- [ ] Dashboard data still there
- [ ] No re-login needed

**Verify:**
- [ ] Session cookie still present
- [ ] AuthContext restored user
- [ ] Data loaded automatically

### 3.8 Test Settings Page

1. Click Settings in sidebar
2. Wait for page load

**Verify:**
- [ ] Profile section shows
- [ ] Name and email fields populated
- [ ] API Configuration section visible
- [ ] Theme toggle works

**Test Profile Update:**
1. Change display name to "John Doe"
2. Click "Save Profile"

**Expected:**
- [ ] Loading indicator shows
- [ ] "Saved" message appears
- [ ] Name in top-right updates

**Verify:**
- [ ] No errors
- [ ] State persists on page reload

### 3.9 Test Logout

1. Go to Settings
2. Scroll to "Danger Zone"
3. Click "Delete Session & Log Out"
4. Confirm in dialog

**Expected:**
- [ ] Redirect to `/login`
- [ ] Session cookie deleted
- [ ] Form cleared

**Verify:**
- [ ] DevTools → Cookies shows no `devpulse_session`
- [ ] Cannot access `/dashboard` without login
- [ ] Can log in again with new email

### 3.10 Test Error Handling in Dashboard

**Simulate backend error:**

1. Backend terminal: Press Ctrl+C to stop server
2. Frontend: Wait ~30 seconds
3. Watch for error handling

**Expected:**
- [ ] Error alert appears (after ~30s)
- [ ] "Live" badge changes to "Cached"
- [ ] Dashboard data still visible (not cleared)
- [ ] No crash

**Verify:**
- [ ] Error message is helpful
- [ ] User can still see data
- [ ] Can try to reconnect

**Restart Backend:**
```bash
npm run dev
```

Expected after ~30 seconds:
- [ ] Error disappears
- [ ] "Live" badge returns
- [ ] Data refreshes

---

## Part 4: Mobile Testing

### 4.1 Test Responsive Layout

1. Open DevTools (F12)
2. Click device toggle (Ctrl+Shift+M)
3. Select "iPhone 12"

**Check Login Page:**
- [ ] Form centered and readable
- [ ] Buttons full-width
- [ ] No horizontal scroll

**Check Dashboard:**
- [ ] Sidebar hidden, hamburger menu visible
- [ ] Charts stack vertically
- [ ] Terminal panel full-width
- [ ] All text readable

### 4.2 Test Mobile Navigation

1. Click hamburger menu
2. Click "Dashboard"

**Expected:**
- [ ] Menu closes
- [ ] Navigation smooth
- [ ] No stuck overflow

---

## Part 5: Error Boundary Testing

### 5.1 Trigger Component Error

Currently, there are no intentional error components. To test error boundaries:

1. Open DevTools console
2. Add a temporary error component to test

**Expected Behavior:**
- [ ] Page shows error message (not blank)
- [ ] Can see "Go Back" button
- [ ] Error details available in expandable section

---

## Part 6: Security Testing

### 6.1 Verify API Keys Hidden

**Check .env files:**
```bash
cat .env | grep FIREBASE
cat server/.env | grep FIREBASE
```

**Verify:**
- [ ] Root `.env` has NO Firebase keys
- [ ] Server `.env` has private key (expected, it's server-side)

### 6.2 Check Browser Sends Credentials

1. Open DevTools (F12)
2. Go to Network tab
3. Click on any `/api/logs` request
4. Check Headers

**Expected:**
- [ ] `Cookie: devpulse_session=...` header present
- [ ] No `Authorization: Bearer <key>` headers with API keys

### 6.3 Verify HttpOnly Cookie

1. DevTools → Application → Cookies
2. Click `devpulse_session`

**Expected:**
- [ ] `HttpOnly` = ✅ (checked)
- [ ] Cannot access from JS console
- Test: `console.log(document.cookie)` - should be empty

---

## Part 7: Performance Testing

### 7.1 Check Network Requests

1. DevTools → Network tab
2. Reload page
3. Wait 60 seconds

**Expected:**
- [ ] First `/api/logs`: ~100-500ms
- [ ] Subsequent polls: ~100-200ms
- [ ] No requests larger than 100KB
- [ ] Total requests at 60s: ~3 (init + 2 polls)

### 7.2 Check Memory

1. DevTools → Memory tab
2. Reload page
3. Take heap snapshot
4. Wait 2 minutes
5. Take another snapshot

**Expected:**
- [ ] No significant memory growth
- [ ] Snapshots similar size (±10%)
- [ ] No memory leak detected

### 7.3 Check CPU

1. DevTools → Performance tab
2. Click Record
3. Wait 30 seconds
4. Stop recording

**Expected:**
- [ ] No continuous high CPU
- [ ] Spikes only during polling (~100ms each)
- [ ] GPU not needed (no animations)

---

## Part 8: Logging & Monitoring

### 8.1 Check Frontend Logs

1. DevTools → Console
2. Reload page

**Expected:**
- [ ] No errors
- [ ] Info logs from errorLogger (if any)
- [ ] No warnings about missing dependencies

### 8.2 Check Backend Logs

Backend terminal should show:
```
[2026-02-12T10:30:00Z] POST /api/auth/login
[2026-02-12T10:30:01Z] GET /api/logs
[2026-02-12T10:30:31Z] GET /api/logs (refresh)
```

**Verify:**
- [ ] All requests logged
- [ ] Timestamps accurate
- [ ] No errors logged

---

## Part 9: Integration Testing

### 9.1 Full User Journey

**Scenario 1: New User**
1. Fresh browser (no cookies)
2. Visit `/dashboard` → redirected to `/login`
3. Enter email → dashboard loads
4. See live data with stats and charts
5. Wait 35 seconds → data refreshes
6. All smooth, no errors

**Verify:**
- [ ] All steps complete
- [ ] No manual intervention needed

**Scenario 2: Returning User**
1. Close browser
2. Reopen to `http://localhost:5173/dashboard`
3. Session restored → no redirect to login
4. Dashboard loads immediately with data

**Verify:**
- [ ] No login required
- [ ] Data persists

**Scenario 3: Error Recovery**
1. Backend running
2. Stop backend
3. Wait 60 seconds
4. See error alert, data visible
5. Restart backend
6. Wait 30 seconds
7. Error disappears, data fresh

**Verify:**
- [ ] Graceful degradation
- [ ] Automatic recovery

---

## Part 10: Final Checklist

### Backend ✅
- [ ] Server starts without errors
- [ ] All endpoints respond (200/401 as expected)
- [ ] Error handling works
- [ ] CORS configured correctly
- [ ] Session management works
- [ ] Firebase integration works

### Frontend ✅
- [ ] Pages load without errors
- [ ] Login flow works end-to-end
- [ ] Dashboard updates live
- [ ] Session persists
- [ ] Error boundaries catch crashes
- [ ] Mobile responsive
- [ ] No console errors

### Security ✅
- [ ] No API keys exposed
- [ ] Sessions use HttpOnly cookies
- [ ] CORS restricted to frontend
- [ ] Invalid requests rejected

### Performance ✅
- [ ] Load time < 2 seconds
- [ ] Poll interval smooth
- [ ] No memory leaks
- [ ] Network efficient

### Error Handling ✅
- [ ] Network errors handled
- [ ] Invalid input rejected
- [ ] Session expiry handled
- [ ] Component errors caught

---

## Troubleshooting

### "Cannot connect to backend"
- [ ] Check backend is running (`npm run dev` in server/)
- [ ] Check port 3001 is not blocked
- [ ] Check CORS is configured
- [ ] Check FRONTEND_URL in server/.env

### "Firebase connection error"
- [ ] Check FIREBASE_PROJECT_ID is set
- [ ] Check FIREBASE_PRIVATE_KEY is complete
- [ ] Check Firestore database exists
- [ ] Check security rules allow reads

### "Session not persisting"
- [ ] Check HttpOnly cookie is set
- [ ] Check cookie domain is correct
- [ ] Check browser hasn't disabled cookies

### "Data not updating"
- [ ] Check polling interval in useLogs.ts (should be 30s)
- [ ] Check /api/logs returns data
- [ ] Check "isLive" is true
- [ ] Check no errors in backend

---

## Success Criteria

Phase 1 is complete when:

✅ Backend starts and serves API without errors  
✅ Frontend loads and shows login page  
✅ Login creates session and redirects to dashboard  
✅ Dashboard shows live data updating every 30s  
✅ Errors handled gracefully with helpful messages  
✅ Session persists across page reloads  
✅ Logout clears session correctly  
✅ Mobile layout responsive  
✅ No API keys exposed in browser  
✅ No console errors (warnings OK)

---

## Next Steps

After passing all tests:
- Record any issues/edge cases
- Document any customizations
- Proceed to Phase 2: State Management
