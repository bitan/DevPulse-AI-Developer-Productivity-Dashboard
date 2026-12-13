# Phase 2 Quick Reference

## Using React Query in Components

### Get Logs with Automatic Caching
```typescript
import { useLogsQuery } from '@/hooks/useLogsQuery';

export function MyComponent() {
  const { logs, stats, dailyActivity, isLoading, error } = useLogsQuery();
  
  return (
    <>
      {isLoading && <Spinner />}
      {error && <ErrorAlert error={error} />}
      {logs.map(log => <LogItem key={log.id} log={log} />)}
    </>
  );
}
```

**What you get for free**:
- ✅ Automatic caching (30s fresh, 5m total)
- ✅ Automatic retry on failure (3x with backoff)
- ✅ Automatic refetch on window focus
- ✅ Deduplication (3 mounts = 1 request)
- ✅ Zod validation on response
- ✅ Helpful error messages

---

## Using Pagination

### Setup Pagination on Logs Page
```typescript
import { usePagination } from '@/hooks/usePagination';
import { useLogsQuery } from '@/hooks/useLogsQuery';

export function LogsPage() {
  const { logs } = useLogsQuery();
  const pagination = usePagination(50); // 50 items per page
  
  // Calculate which logs to show
  const paginatedLogs = logs.slice(
    pagination.offset,
    pagination.offset + pagination.pageSize
  );
  
  return (
    <>
      {paginatedLogs.map(log => <LogItem key={log.id} log={log} />)}
      
      <button onClick={() => pagination.prevPage()}>Previous</button>
      <button onClick={() => pagination.nextPage()}>Next</button>
      
      <select value={pagination.pageSize} 
              onChange={(e) => pagination.setPageSize(Number(e.target.value))}>
        <option value={25}>25 per page</option>
        <option value={50}>50 per page</option>
        <option value={100}>100 per page</option>
      </select>
    </>
  );
}
```

---

## Validation Examples

### Invalid Response Caught
```typescript
// If backend returns invalid data:
{
  logs: [{ invalid: "structure" }],  // Missing required fields
  stats: { invalid: "data" },        // Wrong type
}

// You get helpful error:
// "Invalid logs response: logs.0.command: Required"
```

### Validate Data Manually
```typescript
import { validateLogsResponse, isLogEntry } from '@/lib/schemas';

// Validate a full response
const logs = validateLogsResponse(unknownData);
// throws if invalid, returns LogsResponse if valid

// Check if single item is valid
if (isLogEntry(item)) {
  // item is LogEntry type
}
```

---

## React Query Cache Management

### Manual Refetch
```typescript
const { refetch } = useLogsQuery();

function MyComponent() {
  return (
    <button onClick={() => refetch()}>
      Refresh Now
    </button>
  );
}
```

### Invalidate Cache
```typescript
import { invalidateLogsQueries } from '@/lib/queryClient';

// When something changes on the server
await invalidateLogsQueries();
// Next useLogsQuery() will refetch fresh data
```

### Clear All Caches
```typescript
import { clearAllCaches } from '@/lib/queryClient';

// On logout
await clearAllCaches();
```

---

## Configuration

### Stale Time
```typescript
// In src/lib/queryClient.ts
staleTime: 30 * 1000  // Data is "fresh" for 30 seconds
                      // If you use it within 30s, React Query won't refetch
                      // After 30s, next use triggers background refetch
```

### Garbage Collection
```typescript
gcTime: 5 * 60 * 1000  // Keep data in cache for 5 minutes
                       // After 5 min of not using, data is deleted
```

### Retry Logic
```typescript
retry: 3,              // Try 3 times on failure
retryDelay: (attemptIndex) => Math.min(
  1000 * 2 ** attemptIndex,  // 1s, 2s, 4s... exponential backoff
  30000                      // Max 30 seconds between retries
)
```

---

## Common Patterns

### Loading State
```typescript
const { isLoading } = useLogsQuery();

{isLoading ? <Spinner /> : <Content />}
```

### Error State
```typescript
const { error } = useLogsQuery();

{error && (
  <Alert>
    <strong>Error</strong>
    <p>{error.message}</p>
  </Alert>
)}
```

### Syncing State
```typescript
const { isRefetching } = useLogsQuery();

{isRefetching && <span className="animate-pulse">Syncing...</span>}
```

### Stale Data Indicator
```typescript
const { isStale } = useLogsQuery();

{isStale && <span>Data is outdated — refreshing in 30s</span>}
```

---

## TypeScript Types

### LogsResponse
```typescript
interface LogsResponse {
  logs: LogEntry[];
  stats: Stats;
  dailyActivity: DailyActivity[];
  toolUsage: ToolUsage[];
  isLive: boolean;
  error: string | null;
}
```

### LogEntry
```typescript
interface LogEntry {
  id: string;
  command: string;
  toolType: string;
  timestamp: string;
  hostname: string;
  cwd: string;
}
```

### Stats
```typescript
interface Stats {
  totalCommands: number;
  activeDays: number;
  topTool: string;
  uniqueHosts: number;
}
```

---

## Troubleshooting

### "No refetch happening at 30s"
Check: `refetchOnMount: true` in queryClient config ✅

### "Data is undefined"
Solution: useLogsQuery provides defaults
```typescript
const { logs = [] } = useLogsQuery();  // logs is always array
```

### "Validation error is too cryptic"
Example error:
```
Invalid logs response: logs.0.timestamp: Expected ISO 8601 date string
```

This tells you:
- Field: logs[0].timestamp
- Expected: ISO 8601 date string (like "2024-01-15T10:30:00Z")

### "Pagination not resetting to page 1 on page size change"
This is intentional! When you change page size, we reset to page 1 for UX consistency:
```typescript
setPageSize(100);  // → page automatically resets to 1
```

---

## Performance Tips

### 1. Only Query What You Need
```typescript
// Good: Only get what you need
const { logs, stats } = useLogsQuery();

// Avoid: Getting entire response
const data = useLogsQuery().data;
```

### 2. Use Pagination for Large Lists
```typescript
// Good: Paginate to avoid huge lists
const pagination = usePagination(50);
const paginatedLogs = logs.slice(...);

// Avoid: Rendering all 10,000 logs
{logs.map(...)}  // ❌ Performance issue
```

### 3. Memoize Components if Needed
```typescript
const LogList = React.memo(({ logs }) => (
  <div>{logs.map(log => ...)}</div>
));
```

### 4. Don't Refetch Too Often
```typescript
// Good: Let React Query handle refetching
const { logs } = useLogsQuery();  // Auto-refetch at 30s

// Avoid: Manual refetching in interval
useEffect(() => {
  const interval = setInterval(() => refetch(), 5000);  // ❌ Wasteful
  return () => clearInterval(interval);
}, []);
```

---

## API Reference

### useLogsQuery()
```typescript
{
  logs: LogEntry[];
  stats: Stats;
  dailyActivity: DailyActivity[];
  toolUsage: ToolUsage[];
  isLive: boolean;
  apiError: string | null;
  
  isLoading: boolean;
  isRefetching: boolean;
  isStale: boolean;
  error: Error | null;
  data: LogsResponse;
  refetch: () => Promise<void>;
  status: 'pending' | 'error' | 'success';
}
```

### usePagination(initialPageSize = 50)
```typescript
{
  page: number;
  pageSize: number;
  offset: number;
  
  goToPage: (page: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  setPageSize: (size: number) => void;
  reset: () => void;
  
  isFirstPage: boolean;
}
```

---

## Migration Checklist

If migrating from old useLogs() hook:

- [ ] Replace `import { useLogs }` with `import { useLogsQuery }`
- [ ] Update hook call: `const logsState = useLogsQuery()`
- [ ] Update data access: `logsState.logs` → destructure `logs`
- [ ] Update error handling: `error` → `error.message`
- [ ] Test component still renders correctly
- [ ] Check DevTools Network tab for fewer requests
- [ ] Verify TypeScript types still work

---

## Resources

- **Testing Guide**: `docs/PHASE_2_TESTING.md`
- **Integration Summary**: `docs/PHASE_2_INTEGRATION_SUMMARY.md`
- **Implementation Checklist**: See artifact
- **React Query Docs**: https://tanstack.com/query/latest
- **Zod Docs**: https://zod.dev
