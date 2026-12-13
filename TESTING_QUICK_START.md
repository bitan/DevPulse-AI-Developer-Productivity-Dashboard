# Phase 1 Testing - Quick Start

## 60-Second Setup

```bash
# 1. Run pre-flight check (auto-detect issues)
./test-phase-1.sh  # or .ps1 on Windows

# 2. Terminal 1 - Start backend
cd server && npm run dev

# 3. Terminal 2 - Start frontend
npm run dev:frontend

# 4. Browser - Open
http://localhost:5173
```

Expected: Green checkmarks, no errors, dashboard displays

---

## 5-Minute Happy Path Test

1. **Login Page**
   - [ ] Page loads
   - [ ] No errors in console

2. **Login Flow**
   - [ ] Type: `testuser@example.com`
   - [ ] Click "Continue with Email"
   - [ ] Redirected to dashboard

3. **Dashboard**
   - [ ] Stats cards visible
   - [ ] Charts rendered
   - [ ] "Live — Backend" badge shows
   - [ ] Updated time displays

4. **Data Update**
   - [ ] Wait 35 seconds
   - [ ] See "Refreshing..." indicator
   - [ ] Data updates (time resets to "0s ago")
   - [ ] No page reload

5. **Settings**
   - [ ] Click Settings in sidebar
   - [ ] Profile loads with name/email
   - [ ] Can edit fields
   - [ ] Save Profile works

6. **Logout**
   - [ ] Scroll to Danger Zone
   - [ ] Click Delete Session
   - [ ] Confirm
   - [ ] Redirected to login

**Result:**
- ✅ All steps completed smoothly → **Phase 1 PASS**
- ⚠️ Minor issues → Document & fix
- ❌ Critical issues → Debug first

---

## Detailed 90-Minute Test

Follow `docs/TESTING_PHASE_1.md` with 10 sections:

1. Part 1: Setup (5 min)
2. Part 2: Backend (10 min)
3. Part 3: Frontend (15 min)
4. Part 4: Error Handling (5 min)
5. Part 5: Mobile (5 min)
6. Part 6: Security (5 min)
7. Part 7: Real-Time (10 min)
8. Part 8: Session (5 min)
9. Part 9: Integration (15 min)
10. Part 10: Performance (10 min)

---

## Common Checks

### Backend Running?
```bash
curl http://localhost:3001/health
# Should return: {"status": "ok", "environment": "development"}
```

### Frontend Connected?
- Open DevTools (F12)
- Network tab
- Should see requests to `http://localhost:3001/api/*`

### Session Created?
- DevTools → Application → Cookies
- Look for `devpulse_session`
- Should have HttpOnly = ✓

### Data Updating?
- Wait 35 seconds on dashboard
- Check Network tab
- Should see new `/api/logs` request at ~30 seconds

### No Console Errors?
- DevTools → Console
- Should be empty or only info logs

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| **Port 3001 in use** | `kill $(lsof -t -i :3001)` |
| **Port 5173 in use** | `kill $(lsof -t -i :5173)` |
| **Firebase error** | Check FIREBASE_PROJECT_ID in server/.env |
| **CORS error** | Check FRONTEND_URL in server/.env |
| **Blank page** | Check browser console for errors |
| **Can't login** | Ensure backend is running |
| **Data not updating** | Check /api/logs in Network tab |
| **Session lost** | Check HttpOnly cookie exists |

---

## Pass Criteria

✅ **Phase 1 PASSES when:**
- Backend starts without errors
- Frontend loads without errors
- Login works end-to-end
- Dashboard shows live data
- Data updates every ~30 seconds
- No API keys exposed
- Session persists on reload
- Logout clears session
- Mobile layout responsive
- No console errors

❌ **Phase 1 FAILS if:**
- Backend won't start
- Frontend crashes
- Login doesn't work
- API keys exposed
- Session not persisting
- Critical console errors

---

## Next Steps

1. **Run Tests**
   - Follow quick 5-minute test above
   - Then detailed 90-minute test
   - Fill in TEST_RESULTS.md

2. **Document Issues**
   - Note anything that failed
   - Fix critical issues
   - Re-test

3. **Sign Off**
   - Mark TEST_RESULTS.md as PASS or FAIL
   - If PASS → Ready for Phase 2
   - If FAIL → Fix issues first

4. **Phase 2**
   - Start state management improvements
   - Add React Query
   - Implement data validation

---

## Resources

📖 **Full Testing Guide:** `docs/TESTING_PHASE_1.md`  
📋 **Results Tracking:** `TEST_RESULTS.md`  
📚 **Backend Setup:** `docs/SETUP_BACKEND.md`  
🔐 **Authentication:** `docs/AUTHENTICATION.md`  
⚡ **Real-Time:** `docs/REAL_TIME_UPDATES.md`  
🛡️ **Error Handling:** `docs/ERROR_HANDLING.md`  

---

## Support Contacts

**Backend Issues:**
1. Check if server started (`npm run dev` output)
2. Check port 3001 is free
3. Check FIREBASE_* env vars are set
4. See `docs/SETUP_BACKEND.md`

**Frontend Issues:**
1. Check if frontend started (`npm run dev:frontend` output)
2. Open DevTools console (F12)
3. Check no red errors
4. See `docs/AUTHENTICATION.md`

**Data Issues:**
1. Check Network tab for `/api/logs` requests
2. Check response status is 200
3. Check data returned has expected fields
4. See `docs/REAL_TIME_UPDATES.md`

---

## Expected Timeline

| Activity | Time | Status |
|----------|------|--------|
| **Pre-flight check** | 2 min | Auto |
| **Start servers** | 2 min | Manual |
| **Happy path test** | 5 min | Manual |
| **Detailed tests** | 85 min | Manual |
| **Fix any issues** | 10-30 min | Varies |
| **Sign off** | 2 min | Manual |
| **TOTAL** | 106-136 min | ~2 hours |

---

## Success Indicators

🟢 **All Good:**
- ✅ All tests pass
- ✅ No errors in console
- ✅ All features work
- ✅ Performance acceptable
- ✅ Mobile responsive

🟡 **Minor Issues:**
- ⚠️ Small bugs noted
- ⚠️ Minor performance issue
- ⚠️ Cosmetic problem
- ⚠️ Document and fix
- ⚠️ Re-test before Phase 2

🔴 **Stop & Fix:**
- ❌ Critical bug
- ❌ Security issue
- ❌ Won't start
- ❌ API keys exposed
- ❌ Fix first, then test

---

## Ready?

```bash
# Start testing!
./test-phase-1.sh
```

Then follow the guide at `docs/TESTING_PHASE_1.md`

Good luck! 🚀
