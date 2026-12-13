# Error Handling System

## Overview

DevPulse now has a comprehensive error handling system that:
- Prevents full app crashes from component errors
- Shows user-friendly error UI instead of blank screens
- Logs errors for debugging and monitoring
- Provides multiple ways to handle errors at different levels

---

## Architecture

### 1. Error Boundaries (Global Protection)

**Location**: `src/components/ErrorBoundary.tsx`

Error Boundaries catch React component errors (lifecycle, render, etc.) and display a fallback UI.

**Coverage**:
- App-level boundary: Catches errors anywhere in the app
- Page-level boundaries: Catches errors specific to each page
- Prevents single component from breaking entire app

**How it works**:
```
Component throws error
  ↓
React Error Boundary catches it
  ↓
Logs error with context
  ↓
Displays fallback UI (page-level or app-level)
  ↓
User can go back or retry
```

### 2. Error Logger

**Location**: `src/lib/errorLogger.ts`

Centralized error logging system that:
- Tracks errors in memory (last 100)
- Logs to console in development
- Can integrate with external services (Sentry, etc.)
- Provides error export for support/debugging

### 3. Error Hooks

**Locations**: 
- `src/hooks/useErrorHandler.ts` - For managing error state
- `src/hooks/useAsyncError.ts` - For async operations

Provide component-level error handling for:
- API calls
- Async operations
- User interactions

### 4. Error Display Components

**Locations**:
- `src/components/ErrorBoundary.tsx` - Full-page error UI
- `src/components/PageErrorFallback.tsx` - Page-level error UI
- `src/components/ErrorAlert.tsx` - Inline error message

---

## Usage Guide

### Level 1: Automatic (Error Boundaries)

Error Boundaries are **automatically applied** to all pages in `App.tsx`. No action needed!

If a component throws an error, users see a friendly error page instead of blank screen.

```tsx
// App.tsx - Already wrapped
<PageWithErrorBoundary pageName="Dashboard">
  <Protected>
    <Dashboard />
  </Protected>
</PageWithErrorBoundary>
```

### Level 2: Page-Level Error Handling

For handling specific errors within a page component:

```tsx
import { useErrorHandler } from "@/hooks/useErrorHandler";
import { ErrorAlert } from "@/components/ErrorAlert";

export function MyPage() {
  const { error, handleError, clearError } = useErrorHandler();

  const loadData = async () => {
    try {
      const data = await fetch("/api/data");
      // ...
    } catch (err) {
      handleError(err, { page: "MyPage", action: "loadData" });
    }
  };

  return (
    <div>
      {error && (
        <ErrorAlert error={error} onDismiss={clearError} />
      )}
      <button onClick={loadData}>Load Data</button>
    </div>
  );
}
```

### Level 3: Async Error Wrapping

For async functions with automatic error handling:

```tsx
import { useAsyncErrorHandler } from "@/hooks/useAsyncError";
import { ErrorAlert } from "@/components/ErrorAlert";

export function MyComponent() {
  const { error, wrap, clearError } = useAsyncErrorHandler();

  // Wrap async function
  const handleSave = wrap(
    async (data: unknown) => {
      const response = await fetch("/api/save", {
        method: "POST",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Save failed");
      return response.json();
    },
    { component: "MyComponent", action: "save" }
  );

  return (
    <div>
      {error && <ErrorAlert error={error} onDismiss={clearError} />}
      <button onClick={() => handleSave({ name: "test" })}>
        Save
      </button>
    </div>
  );
}
```

### Level 4: Promise Catching

For one-off async operations:

```tsx
import { useAsyncError } from "@/hooks/useAsyncError";

export function MyComponent() {
  const { error, clearError, captureError } = useAsyncError();

  const handleClick = async () => {
    const result = await captureError(
      fetch("/api/endpoint").then(r => r.json()),
      { action: "fetchData" }
    );
    if (result) {
      // Success
    }
  };

  return (
    <div>
      {error && <ErrorAlert error={error} onDismiss={clearError} />}
    </div>
  );
}
```

---

## Error Types & Handling

### React Component Errors

**Examples**: Render errors, event handler errors, lifecycle errors

**Caught by**: Error Boundaries (automatic)

**Example**:
```tsx
export function BadComponent() {
  // This will be caught by error boundary
  throw new Error("Render failed!");
}
```

### Async/API Errors

**Examples**: Failed API calls, fetch errors, timeout

**Caught by**: useAsyncError hook or try-catch with handleError

**Example**:
```tsx
const handleSave = async () => {
  try {
    await fetch("/api/save");
  } catch (err) {
    handleError(err, { action: "save" });
  }
};
```

### Validation Errors

**Examples**: Invalid user input, failed data validation

**Caught by**: Component logic (not auto-caught)

**Example**:
```tsx
const validate = (email: string) => {
  if (!email.includes("@")) {
    return new Error("Invalid email");
  }
  return null;
};

const error = validate(email);
if (error) {
  handleError(error, { field: "email" });
}
```

---

## Error Context & Debugging

All logged errors include context information:

```typescript
{
  timestamp: "2026-02-12T10:30:00.000Z",
  message: "Failed to fetch logs",
  stack: "Error: Failed to fetch...",
  context: {
    page: "Dashboard",
    action: "loadLogs",
    userId: "user@example.com"
  },
  severity: "error"
}
```

### Exporting Error Logs

For debugging or support:

```tsx
import { errorLogger } from "@/lib/errorLogger";

// In browser console:
copy(errorLogger.exportLogs())
```

This creates a JSON file with all logged errors.

---

## Error States by Page

### Dashboard
- **Potential errors**: 
  - Failed to load logs
  - Firestore connection error
  - Chart rendering error
- **Handled by**: Page error boundary + ErrorAlert
- **Fallback**: Shows error message with retry button

### Settings
- **Potential errors**:
  - Failed to save profile
  - Failed to export CSV
- **Handled by**: useErrorHandler hook
- **Fallback**: ErrorAlert below form

### Logs
- **Potential errors**:
  - Failed to load log entries
  - Export CSV error
- **Handled by**: Page error boundary
- **Fallback**: Error page with go-back option

---

## Development Tips

### Testing Error Boundaries

To test error boundaries during development:

```tsx
// In any component:
function TestError() {
  const [shouldError, setShouldError] = useState(false);

  if (shouldError) {
    throw new Error("Test error from component!");
  }

  return (
    <button onClick={() => setShouldError(true)}>
      Trigger Error
    </button>
  );
}
```

### Viewing Logged Errors

```tsx
import { errorLogger } from "@/lib/errorLogger";

// In browser console:
console.table(errorLogger.getLogs());
errorLogger.exportLogs();
```

### Clearing Logs

```tsx
import { errorLogger } from "@/lib/errorLogger";

errorLogger.clearLogs();
```

---

## Production Monitoring

### Current Setup
- Errors logged to browser console
- Errors stored in memory (last 100)
- Can export logs via console

### Future Enhancements
1. **Sentry Integration**: Send errors to Sentry
2. **LogRocket**: Session replay and error tracking
3. **Custom Analytics**: Track error frequency and impact
4. **Alert System**: Notify admins of critical errors

**To add Sentry**:
```bash
npm install @sentry/react @sentry/tracing
```

Then initialize in `src/main.tsx`:
```tsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
});
```

---

## Error Recovery Patterns

### Pattern 1: Retry with Backoff

```tsx
const withRetry = async (fn: () => Promise<any>, maxRetries = 3) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i === maxRetries - 1) throw err;
      await new Promise(resolve => 
        setTimeout(resolve, Math.pow(2, i) * 1000)
      );
    }
  }
};
```

### Pattern 2: Fallback Data

```tsx
const loadData = async () => {
  try {
    return await fetch("/api/data").then(r => r.json());
  } catch (err) {
    console.warn("Failed to load data, using fallback");
    return getFallbackData();
  }
};
```

### Pattern 3: Graceful Degradation

```tsx
const renderChart = () => {
  try {
    return <ComplexChart data={data} />;
  } catch (err) {
    return <SimpleChartFallback data={data} />;
  }
};
```

---

## Checklist for Adding Error Handling to New Components

- [ ] Component is wrapped in error boundary (pages are auto-wrapped)
- [ ] API calls use try-catch or useAsyncError hook
- [ ] User feedback shown for errors (ErrorAlert or similar)
- [ ] Error context logged with helpful information
- [ ] Error messages are user-friendly (not technical)
- [ ] Retry/recovery options provided when possible

---

## Common Error Messages

| Message | Cause | Solution |
|---------|-------|----------|
| "Failed to fetch logs" | API error | Check backend is running, network connection |
| "Invalid email" | Validation | Show inline validation error, check format |
| "Session expired" | Auth error | Redirect to login, offer to log in again |
| "Something went wrong" | Unknown error | Show details, suggest refresh/contact support |

