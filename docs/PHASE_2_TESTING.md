# Phase 2 Testing Guide: React Query & Zod Validation

## Quick Start: Verify Phase 2 is Working

This guide walks you through testing React Query caching, Zod validation, and pagination in just 15 minutes.

---

## 📋 Prerequisites

Before testing, make sure:
1. Backend is running: `cd server && npm run dev`
2. Frontend is running: `npm run dev:frontend`
3. You're logged in and can see the Dashboard
4. Browser DevTools Network tab is open (F12)

---

## Test 1: React Query Caching (5 minutes)

### Goal
Verify that React Query prevents duplicate requests when navigating between pages.

### Steps

1. **Open Dashboard**
   - Navigate to http://localhost:5173/dashboard
   - In DevTools Network tab, filter by "logs" to see API calls

2. **Record Initial Request**
   - You should see 1 request to `/api/logs` (might show as `/logs` if proxied)
   - Note the timestamp
   - Response size (~2-5KB depending on your log count)

3. **Navigate Away**
   - Click on "Logs" in the sidebar
   - You should see `/api/logs` called AGAIN (data still needed)
   - This is expected—Logs page needs the same data

4. **Navigate Back (< 30 seconds)**
   - Go back to Dashboard
   - **Expected**: NO new request to `/api/logs`
   - React Query serves from cache because data is "fresh" (stale time is 30s)
   - This confirms caching is working! ✅

5. **Wait for Stale Time (> 30 seconds)**
   - Stay on Dashboard for 30+ seconds
   - Don't interact with the page
   - **Expected**: After ~30s, automatic background request to `/api/logs`
   - You'll see "Syncing..." indicator briefly in the status bar
   - This confirms automatic refetching on stale data! ✅

### Expected Network Pattern
```
Time: 0s   → GET /api/logs (fresh data loaded)
Time: 10s  → Switch to Logs page (uses cache, no request)
Time: 15s  → Back to Dashboard (uses cache, no request)
Time: 30s+ → Automatic refresh (data stale, background fetch)
Time: 45s+ → Switch to Logs (uses fresh cache, no request)
```

---

## Test 2: Zod Validation (5 minutes)

### Goal
Verify that invalid API responses are caught and show helpful error messages.

### Steps

1. **Keep Dashboard Open**
   - Open DevTools Console (F12 → Console tab)
   - This is where validation errors will appear

2. **Temporarily Break the Backend** (optional, for advanced testing)
   - In `server/src/routes/logs.ts`, temporarily modify the response:

   ```typescript
   // Before:
   res.json({
     logs: logEntries,
     stats: { ... },
     // etc
   });

   // After (inject invalid data):
   res.json({
     logs: [{ invalid: "structure" }], // Missing required fields!
     stats: { totalCommands: "not a number" }, // Wrong type!
     // etc
   });
   ```

3. **Trigger a Refetch**
   - Switch to a different page and back
   - Or wait 30s for automatic refetch
   - **Expected**: Error in Console showing which field is invalid:
   ```
   Error: Invalid logs response: logs.0.command: Required
   ```
   This shows Zod caught the validation error! ✅

4. **Revert the Backend Change**
   - Remove the invalid data
   - Backend should automatically hot-reload
   - Dashboard should recover and show data normally

### What This Proves
- ✅ All API responses are validated at runtime
- ✅ Invalid data is caught before reaching UI
- ✅ Error messages are helpful (tell you exactly which field is wrong)
- ✅ No silent failures or runtime exceptions

---

## Test 3: Pagination (5 minutes)

### Goal
Verify that pagination works correctly on the Logs page.

### Steps

1. **Navigate to Logs Page**
   - Click "Logs" in sidebar
   - You should see: "Showing 1–50 of [total] logs"
   - Shows 50 log entries by default

2. **Change Page Size**
   - Find the page size dropdown (bottom right of pagination controls)
   - Select "100 per page"
   - **Expected**:
     - Page resets to 1
     - Shows "Showing 1–100 of [total] logs"
     - 100 entries now visible

3. **Navigate Pages**
   - Click "Next" button
   - **Expected**: Shows "Showing 101–200 of [total] logs"
   - Page indicator shows "Page 2 of [total pages]"

4. **Go Back**
   - Click "Previous" button
   - **Expected**: Back to "Showing 1–100"
   - Page indicator shows "Page 1"

5. **Go to Specific Page** (if page count > 1)
   - Click "Next" multiple times or use keyboard navigation
   - Change page size back to "50 per page"
   - **Expected**: Resets to Page 1, shows "Showing 1–50"

### Expected Behavior Summary
- ✅ Page size selector works (25, 50, 100 options)
- ✅ Changing page size resets to page 1 (UX best practice)
- ✅ Next/Previous buttons navigate correctly
- ✅ Log count updates match the range shown
- ✅ Empty state appears when no logs

---

## Test 4: Error Retry Logic (Advanced - 5 minutes)

### Goal
Verify that React Query automatically retries failed requests 3 times with exponential backoff.

### Steps

1. **Simulate Network Failure**
   - Open DevTools → Network tab
   - Check "Offline" mode (or temporarily stop backend)
   - Navigate to Dashboard
   - **Expected**: Error shown to user, but console shows retry attempts

2. **Monitor Retries in Console**
   - Open DevTools → Console
   - Each retry logs context: `{context: "useLogsQuery", attempt: N}`
   - You should see 3 attempts total

3. **Measure Timing** (optional)
   - 1st attempt: 0ms
   - 2nd attempt: ~1000ms (1s)
   - 3rd attempt: ~3000ms (3s total, exponential backoff)
   - Each failure logs to error logger

4. **Restore Connection**
   - Uncheck "Offline" mode or restart backend
   - Dashboard should recover automatically
   - Shows "Live — React Query" indicator

### Configuration Verification
In `src/lib/queryClient.ts`:
```typescript
retry: 3,  // ← 3 retry attempts
retryDelay: (attemptIndex) => Math.min(
  1000 * 2 ** attemptIndex,  // ← Exponential backoff
  30000  // ← Max 30s between retries
),
```

---

## Test 5: Window Focus Refetch (Bonus - 2 minutes)

### Goal
Verify that React Query refetches data when user returns to the browser window.

### Steps

1. **Open Dashboard and Note Time**
   - Record current time in Network tab
   - Scroll to find the last `/api/logs` request

2. **Switch Away from Browser**
   - Alt+Tab to another window (or use DevTools)
   - Stay away for 10+ seconds

3. **Return to Browser**
   - Switch back to your browser window
   - **Expected**: New `/api/logs` request appears in Network tab
   - This confirms `refetchOnWindowFocus: true` is working! ✅

---

## 📊 Verification Checklist

After running the above tests, verify these checkboxes:

- [ ] **Test 1**: Requests are deduplicated within 30s (no duplicate /api/logs calls)
- [ ] **Test 1**: Automatic background refetch happens at 30s+ mark
- [ ] **Test 1**: "Syncing..." indicator appears during refetch
- [ ] **Test 2**: Invalid response data triggers validation error
- [ ] **Test 2**: Error message shows specific field that failed
- [ ] **Test 3**: Page size selector changes items per page
- [ ] **Test 3**: Changing page size resets to page 1
- [ ] **Test 3**: Next/Previous buttons navigate correctly
- [ ] **Test 4**: Failed requests retry 3 times automatically
- [ ] **Test 4**: Retry timing follows exponential backoff (1s, 3s)
- [ ] **Test 5**: Returning to window triggers refetch

**Result**: If all checked, Phase 2 is working perfectly! ✅

---

## 🐛 Troubleshooting

### Issue: No automatic refetch at 30s mark
**Solution**: Check that `refetchOnMount: true` in `src/lib/queryClient.ts`

### Issue: Pagination shows but no data
**Solution**: Verify backend /api/logs returns valid data structure (see `src/lib/schemas.ts`)

### Issue: Validation errors too cryptic
**Solution**: They're intentionally detailed! They show exact path and type error. This is a feature, not a bug.

### Issue: Page doesn't update when page size changes
**Solution**: This is working as designed—page size change resets to page 1 for UX consistency

---

## 📝 Notes for Developers

### React Query Configuration
- **staleTime**: 30 seconds (matches manual polling interval from Phase 1)
- **gcTime**: 5 minutes (garbage collection, keeps cached data in memory)
- **retry**: 3 attempts with exponential backoff
- **refetchOnWindowFocus**: true (keeps data fresh)
- **refetchOnMount**: true (refetch if stale)
- **refetchOnReconnect**: true (refetch after network reconnect)

### Zod Schemas
All API responses validated with Zod schemas:
- `LogsResponseSchema` - Full logs API
- `LoginResponseSchema` - Auth endpoint
- `SessionResponseSchema` - Session check endpoint
- Validation happens immediately after fetch, before any usage

### Pagination Implementation
- `usePagination()` hook manages page state independently
- Works with React Query caching (pagination state is local)
- Supports both finite and infinite pagination patterns
- Reset-on-change behavior prevents UX confusion

---

## 🎯 Success Criteria

Your Phase 2 implementation is successful if:

1. ✅ **Network requests are deduplicated** within 30-second stale window
2. ✅ **Invalid responses trigger validation errors** with helpful messages
3. ✅ **Pagination works** with configurable page size
4. ✅ **Automatic retries** happen on failure (3x with backoff)
5. ✅ **Window focus triggers refetch** (keeps data fresh)
6. ✅ **UI shows sync status** (Syncing... indicator)
7. ✅ **No type errors** in TypeScript for new Phase 2 code

You're ready to move to Phase 3 when all criteria are met!

---

## Next: Phase 3 Planning

After Phase 2 testing, consider:
- UI/UX improvements (better loading states, skeletons)
- Mutation hooks (useUpdateProfile, useLogin)
- Infinite query pattern for "Load More"
- Cache persistence (localStorage)
- Real-time sync (WebSocket + React Query)
