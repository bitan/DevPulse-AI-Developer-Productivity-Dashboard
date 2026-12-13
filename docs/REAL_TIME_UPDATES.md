# Real-Time Updates System

## Overview

DevPulse implements **polling-based real-time updates** that:
- Fetch fresh data every 30 seconds automatically
- Show live/cached status to users
- Display last update time
- Support manual refresh
- Handle network errors gracefully
- Keep data fresh without overloading backend

---

## Architecture

### Polling Strategy

```
User opens dashboard
  ↓
useLogs hook initializes
  ↓
Fetch logs immediately (show loading)
  ↓
Update state with data
  ↓
Show "Live" badge
  ↓
Wait 30 seconds
  ↓
Fetch logs again (show refreshing)
  ↓
Update only if changed (smooth UX)
  ↓
Repeat every 30 seconds
  ↓
User closes page
  ↓
Stop polling (cleanup)
```

### Why Polling vs WebSockets?

| Aspect | Polling | WebSockets |
|--------|---------|-----------|
| **Setup** | Simple | Complex |
| **Cost** | Low | Low-Medium |
| **Latency** | 0-30s | <1s |
| **Connections** | Stateless | Stateful |
| **For this app** | ✅ Perfect | Overkill |

**Polling is ideal** because:
- Data doesn't need sub-second updates
- No persistent connections needed
- Simple to debug and test
- Scales easily

---

## Components

### 1. useLogs Hook

**Location**: `src/hooks/useLogs.ts`

The main hook that handles polling and state management.

**Features:**
- Automatic polling every 30 seconds
- Separate `isLoading` (first load) and `isRefreshing` (polls)
- Tracks `lastUpdated` timestamp
- Keeps old data on refresh error
- Full error logging

**Usage:**
```tsx
const logsState = useLogs();

// Properties
logsState.logs              // Array of log entries
logsState.stats             // Aggregated statistics
logsState.isLoading         // First load in progress
logsState.isRefreshing      // Refresh in progress
logsState.isLive            // Backend is responding
logsState.error             // Current error (if any)
logsState.lastUpdated       // When data was last updated
```

### 2. usePolling Hook

**Location**: `src/hooks/usePolling.ts`

Generic polling hook for other components.

**Usage:**
```tsx
usePolling(
  async () => {
    const data = await fetch("/api/data").then(r => r.json());
    setData(data);
  },
  {
    interval: 30000,        // Poll every 30 seconds
    enabled: true,          // Enable/disable polling
    onError: (err) => console.error(err),
    retryOnError: true,     // Keep polling even on error
  }
);
```

### 3. useRefresh Hook

**Location**: `src/hooks/useRefresh.ts`

Hook for manual refresh functionality.

**Usage:**
```tsx
const { isRefreshing, refresh } = useRefresh(
  async () => {
    await fetchLogs();
  },
  1000  // Cooldown between refreshes
);

return (
  <button onClick={refresh} disabled={isRefreshing}>
    {isRefreshing ? "Refreshing..." : "Refresh Now"}
  </button>
);
```

### 4. LiveIndicator Component

**Location**: `src/components/LiveIndicator.tsx`

Visual indicator showing data freshness status.

**Features:**
- Live dot (animated when live)
- Cached label (when offline)
- Time since last update
- Manual refresh button

**Usage:**
```tsx
<LiveIndicator
  isLive={logsState.isLive}
  isRefreshing={logsState.isRefreshing}
  lastUpdated={logsState.lastUpdated}
  onRefresh={() => refetch()}
/>
```

---

## Update Flow

### First Load (Page Open)

```
1. Component mounts
2. useLogs initializes
3. Set isLoading = true
4. Fetch /api/logs
5. Backend returns data
6. Set state (logs, stats, isLive, lastUpdated)
7. Set isLoading = false
8. Show dashboard with data
9. Schedule next poll
```

**Visual**: Loading spinner → Data displays

### Subsequent Polls (Every 30s)

```
1. 30 seconds pass
2. useLogs calls fetcher again
3. Set isRefreshing = true
4. Fetch /api/logs
5. Backend returns data
6. Merge with existing state
7. Set isRefreshing = false
8. Update lastUpdated
9. Schedule next poll
```

**Visual**: "Refreshing..." label → Data updates smoothly

### Error During Poll

```
1. Fetch fails (network error)
2. Catch error
3. Set error message
4. Set isLive = false
5. KEEP existing data (don't clear)
6. Log error
7. Schedule retry
```

**Visual**: Error alert appears, data stays visible

### Manual Refresh

```
1. User clicks "Refresh Now"
2. Set isRefreshing = true
3. Fetch /api/logs
4. Update state
5. Set isRefreshing = false
6. Update lastUpdated
```

**Visual**: Spin icon → Data refreshes immediately

---

## Data Freshness

### Live Badge

**Green "Live" badge** = Backend responding:
```tsx
<span className="bg-primary text-primary-foreground">
  <span className="animate-pulse">●</span> Live — Backend
</span>
```

Appears when:
- API requests succeed
- `isLive === true` in response

**Gray "Cached" badge** = Using fallback data:
```tsx
<span className="bg-muted text-muted-foreground">
  ● Cached
</span>
```

Appears when:
- API requests failing
- Showing old/stale data
- `isLive === false`

### Last Updated Time

Shows how fresh the data is:
- `0s ago` - Just updated
- `30s ago` - One poll interval old
- `2m ago` - Multiple polls missed
- `Never` - No successful update yet

### Update Indicators

**Loading (first load):**
```tsx
<Spinner /> Loading...
```

**Refreshing (polls):**
```tsx
<RefreshCw className="animate-spin" /> Refreshing...
```

**Error:**
```tsx
<AlertCircle /> Connection Error
```

---

## Implementation Details

### Polling Interval

**Default**: 30 seconds

```ts
const POLL_INTERVAL = 30000; // milliseconds
```

**Why 30 seconds?**
- Not too frequent (saves bandwidth)
- Not too slow (keeps data reasonably fresh)
- Good balance for developer productivity tracking

**To change:**
```ts
// In src/hooks/useLogs.ts
const POLL_INTERVAL = 60000; // 60 seconds
```

### State Management

**Three separate flags:**

```ts
isLoading      // First data load
isRefreshing   // Background polls
isLive         // Backend responding
```

This prevents showing loading spinners every 30 seconds.

**Example:**
```tsx
{logsState.isLoading && <FullScreenSpinner />}
{logsState.isRefreshing && <UpdateIndicator />}
{!logsState.isLive && <CachedBadge />}
```

### Error Handling

**Don't clear data on error:**
```ts
// ✅ Good - shows stale data with error
setError(errorMsg);
// Keep existing logs

// ❌ Bad - blank screen
setLogs([]);
setError(errorMsg);
```

**Retry automatically:**
```ts
// Error during poll
// Keep polling anyway
// User sees: stale data + error alert
// Next poll might succeed
```

**Log for debugging:**
```ts
errorLogger.logError(err, {
  action: "fetchLogs",
  isFirstLoad: true,
});
```

### Cleanup on Unmount

```tsx
useEffect(() => {
  // Setup polling
  startPolling();

  return () => {
    // Cleanup
    cancelled = true;
    clearTimeout(timeoutRef);
  };
}, []);
```

Prevents:
- Memory leaks
- State updates after unmount
- Multiple simultaneous requests

---

## Performance Optimization

### Request Deduplication

Don't send multiple requests simultaneously:
```ts
// ✅ Good - one at a time
await fetchLogs();
await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL));

// ❌ Bad - overlapping requests
setTimeout(() => fetchLogs(), 0);
setTimeout(() => fetchLogs(), 0);
```

### Smart Updates

Only update UI if data changed:
```tsx
// ✅ Good - React knows what changed
setLogs(response.logs);        // Only if changed
setStats(response.stats);       // Only if changed

// ❌ Bad - force full re-render
setState({ ...state, logs: response.logs });
```

### Cooldown on Manual Refresh

Prevent spam-clicking refresh:
```tsx
const { isRefreshing, refresh } = useRefresh(
  fetcher,
  1000  // Can't refresh more than once per second
);
```

---

## Monitoring & Analytics

### Track Performance

```ts
errorLogger.logInfo("Dashboard data refreshed", {
  commands: response.logs.length,
  timestamp: new Date().toISOString(),
  duration: "234ms",  // Add timing
});
```

### Track Errors

```ts
errorLogger.logError(err, {
  action: "fetchLogs",
  retry: 3,  // How many retries
  backoff: "exponential",  // Backoff strategy
});
```

### Monitor Freshness

```ts
// Track time since update
const staleness = Date.now() - lastUpdated.getTime();
if (staleness > 60000) {  // Over 2 minutes old
  console.warn("Data stale:", staleness);
}
```

---

## Common Issues

### Data Not Updating

**Check:**
1. Browser DevTools → Network tab
2. See `/api/logs` requests every 30s?
3. Check response status (200 vs 500)
4. Check backend logs

**Solutions:**
- Restart backend server
- Check network connectivity
- Verify backend is running on port 3001
- Check CORS configuration

### Polling Too Aggressive

**Symptoms:** High CPU, frequent requests

**Solution:** Increase poll interval
```ts
// From 30 seconds to 60 seconds
const POLL_INTERVAL = 60000;
```

### Stale Data After Error

**Expected behavior**: Shows old data + error message

**Why**: Better UX than blank screen

**To change**: Modify useLogs.ts to clear data on error (not recommended)

### Manual Refresh Doesn't Work

**Check:** 
1. Backend running?
2. CORS headers correct?
3. Session valid?

**Solutions:**
- Log out and log back in
- Check browser console for errors
- Verify network requests succeed

---

## Future Enhancements

### 1. WebSocket Upgrade

For sub-second updates:
```ts
// server/src/websocket.ts
io.on("connection", (socket) => {
  db.watch(["devpulse_commands"], (change) => {
    socket.emit("update", change);
  });
});
```

### 2. Incremental Updates

Only fetch changed data:
```ts
// Instead of refetching all logs
await fetchSince(lastUpdated);
```

### 3. Background Sync

Sync when page returns to focus:
```tsx
useEffect(() => {
  const handleVisibility = () => {
    if (!document.hidden) {
      refreshLogs();  // Sync when user returns
    }
  };
  
  document.addEventListener("visibilitychange", handleVisibility);
  return () => document.removeEventListener("visibilitychange", handleVisibility);
}, []);
```

### 4. Offline Mode

Show "Last synced" and queue updates:
```ts
// When offline
navigator.onLine === false
// Keep UI responsive
// Sync when online again
```

### 5. Push Notifications

Backend notifies client of important updates:
```ts
// Server pushes instead of polling
socket.emit("newCommand", { command, timestamp });
```

---

## Testing

### Unit Tests

```tsx
// tests/useLogs.test.ts
test("polls every 30 seconds", async () => {
  jest.useFakeTimers();
  
  const { result } = renderHook(() => useLogs());
  
  expect(result.current.isLoading).toBe(true);
  
  jest.advanceTimersByTime(30000);
  
  await waitFor(() => {
    expect(result.current.isRefreshing).toBe(true);
  });
  
  jest.useRealTimers();
});
```

### Manual Testing

1. Open dashboard
2. See loading → data appears
3. Wait 30 seconds
4. See refresh briefly
5. Data updates
6. Close DevTools Network tab
7. Click Refresh button
8. Data updates immediately

### Performance Testing

```ts
// Monitor polling performance
performance.mark("poll-start");
await fetchLogs();
performance.mark("poll-end");
performance.measure("poll", "poll-start", "poll-end");
```

---

## Troubleshooting Checklist

- [ ] Backend running on port 3001?
- [ ] Network tab shows `/api/logs` requests?
- [ ] Response status is 200?
- [ ] Response includes `logs` array?
- [ ] `isLive` is true in response?
- [ ] `lastUpdated` changes every 30s?
- [ ] No errors in browser console?
- [ ] No errors in backend logs?
- [ ] Session valid (not expired)?
- [ ] CORS headers correct?

