# Authentication System

## Overview

DevPulse uses a **secure session-based authentication system** with:
- Backend session management (HTTP Only cookies)
- Email-only login (OAuth coming soon)
- Session persistence across page reloads
- Automatic session validation
- Profile management

---

## Architecture

### Session Flow

```
User Login
  ↓
POST /api/auth/login { email }
  ↓
Backend creates session, generates ID
  ↓
Backend sets cookie: devpulse_session=xyz (HttpOnly, Secure)
  ↓
Frontend stores nothing (cookie handled by browser)
  ↓
Frontend redirects to dashboard
  ↓
User navigates around
  ↓
Browser includes cookie automatically with requests
  ↓
Backend validates session from cookie
  ↓
Request succeeds
```

### Why HttpOnly Cookies?

| Security Aspect | localStorage | HttpOnly Cookie |
|-----------------|--------------|-----------------|
| **JavaScript Access** | ✅ Can read (XSS risk) | ❌ Cannot read (safe) |
| **HTTP Requests** | ❌ Manual transmission | ✅ Automatic (browser sends) |
| **CSRF Protected** | ❌ Vulnerable | ✅ Via SameSite=Lax |
| **Domain Specific** | ❌ All scripts | ✅ Only API domain |
| **Expiration** | ❌ Manual handling | ✅ Automatic server-side |

---

## Implementation Details

### Backend Routes

#### POST /api/auth/login
Login with email and create a session.

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "user": {
    "email": "user@example.com",
    "name": "user"
  },
  "sessionId": "session_1707...xyz"
}
```

**Cookies Set:**
- `devpulse_session=session_1707...xyz` (HttpOnly, Secure, SameSite=Lax)

**Error Codes:**
- `400 INVALID_EMAIL` - Invalid email format
- `500` - Server error

---

#### GET /api/auth/session
Check if user has a valid session.

**Request:**
- No body (uses cookie from request)

**Response:**
```json
{
  "user": {
    "email": "user@example.com",
    "name": "user"
  }
}
```

**Error Codes:**
- `401 NO_SESSION` - No session cookie found
- `401 SESSION_EXPIRED` - Session expired

---

#### PUT /api/auth/profile
Update user profile.

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com"
}
```

**Response:**
```json
{
  "user": {
    "email": "john@example.com",
    "name": "John Doe"
  }
}
```

**Error Codes:**
- `401 UNAUTHORIZED` - No session
- `401 SESSION_EXPIRED` - Session expired

---

#### POST /api/auth/logout
Invalidate current session.

**Request:**
- No body (uses cookie)

**Response:**
```json
{
  "success": true
}
```

**Side Effects:**
- Session deleted from server
- Cookie cleared from browser

---

### Frontend API

#### `useAuth()` Hook

Access authentication context in any component:

```tsx
import { useAuth } from "@/context/AuthContext";

export function MyComponent() {
  const { user, isLoading, isAuthenticated, error, login, logout, updateProfile, clearError } = useAuth();

  if (isLoading) return <div>Loading...</div>;
  
  if (!isAuthenticated) return <div>Please log in</div>;

  return (
    <div>
      <p>Welcome, {user?.name}!</p>
      <button onClick={() => logout()}>Logout</button>
    </div>
  );
}
```

#### Properties

| Property | Type | Description |
|----------|------|-------------|
| `user` | `User \| null` | Current logged-in user |
| `isLoading` | `boolean` | Restoring session on mount |
| `isAuthenticated` | `boolean` | User is logged in |
| `error` | `Error \| null` | Last auth error |
| `login(email)` | `Promise<void>` | Login with email |
| `logout()` | `Promise<void>` | Logout user |
| `updateProfile(name, email)` | `Promise<void>` | Update profile |
| `clearError()` | `() => void` | Clear error message |

---

## Usage Examples

### Login Form

```tsx
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";

export function LoginForm() {
  const navigate = useNavigate();
  const { login, error } = useAuth();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login(email);
      navigate("/dashboard");
    } catch (err) {
      console.error("Login failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error.message}</div>}
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email"
      />
      <button type="submit" disabled={isLoading}>
        {isLoading ? "Signing in..." : "Sign In"}
      </button>
    </form>
  );
}
```

### Protected Route

```tsx
import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <div>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;
  
  return children;
}
```

### Profile Update

```tsx
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { ErrorAlert } from "@/components/ErrorAlert";

export function ProfileSettings() {
  const { user, updateProfile, error } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await updateProfile(name, email);
      alert("Profile updated!");
    } catch (err) {
      console.error("Update failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      {error && <ErrorAlert error={error} />}
      <input value={name} onChange={(e) => setName(e.target.value)} />
      <input value={email} onChange={(e) => setEmail(e.target.value)} />
      <button onClick={handleSave} disabled={isLoading}>
        {isLoading ? "Saving..." : "Save Profile"}
      </button>
    </div>
  );
}
```

### Logout

```tsx
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";

export function LogoutButton() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    if (window.confirm("Are you sure you want to logout?")) {
      await logout();
      navigate("/login", { replace: true });
    }
  };

  return (
    <button onClick={handleLogout}>
      Logout
    </button>
  );
}
```

---

## Session Lifecycle

### Session Creation

1. User enters email on login page
2. Frontend calls `POST /api/auth/login`
3. Backend validates email format
4. Backend generates unique session ID
5. Backend stores session in memory
6. Backend sets HttpOnly cookie with session ID
7. Frontend receives user data, updates context
8. Frontend redirects to dashboard

### Session Restoration

1. App mounts
2. AuthProvider calls `GET /api/auth/session`
3. Browser automatically includes session cookie
4. Backend validates session from cookie
5. Backend checks if session not expired
6. Backend returns user data
7. Frontend updates context with user
8. App renders dashboard (or login if no session)

### Session Validation

1. Any API request
2. Browser automatically includes cookie
3. Backend middleware checks cookie
4. If valid: request proceeds
5. If invalid/expired: return 401
6. Frontend catches 401 and redirects to login

### Session Expiration

1. Session created 7 days ago
2. User makes request
3. Backend checks session age
4. Backend deletes expired session
5. Backend returns 401 SESSION_EXPIRED
6. Frontend logs user out automatically

### Logout

1. User clicks logout
2. Frontend calls `POST /api/auth/logout`
3. Backend deletes session from memory
4. Backend clears cookie
5. Frontend clears user context
6. Frontend redirects to login

---

## Error Handling

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| `INVALID_EMAIL` | Invalid email format | Use valid email (name@domain.com) |
| `NO_SESSION` | Not logged in | Go to login page, enter email |
| `SESSION_EXPIRED` | Session older than 7 days | Log in again |
| `UNAUTHORIZED` | No valid session for action | Log in first |

### Error Codes

**Returned by API:**
```json
{
  "error": {
    "message": "No active session",
    "code": "NO_SESSION"
  }
}
```

**Handled in AuthContext:**
- Errors logged with context (action, email, etc.)
- Stored in `error` state
- Can be cleared with `clearError()`
- Displayed in ErrorAlert component

---

## Security Considerations

### HttpOnly Cookies

✅ **Secure**: Cannot be accessed by JavaScript (prevents XSS theft)
✅ **Automatic**: Browser sends with every request (no manual handling)
✅ **Expiring**: Server controls lifetime
✅ **Domain-specific**: Only sent to API domain

### Session Validation

✅ **Server-side**: Session checked on every request
✅ **Timeout**: Sessions expire after 7 days
✅ **Last Activity**: Can be updated per request
✅ **Revocable**: Logout invalidates immediately

### CSRF Protection

✅ **SameSite=Lax**: Cookie only sent from same site
✅ **Origin Check**: CORS configured for frontend domain
✅ **No Credentials in URL**: Session in cookie, not query param

### Best Practices

1. **Never log credentials**: Don't log email/password in console
2. **Use HTTPS in production**: Secure flag prevents HTTP transmission
3. **Rotate sessions**: Consider implementing token refresh
4. **Validate on backend**: Never trust frontend validation
5. **Clear cookies on logout**: Browser automatically clears HttpOnly cookies

---

## OAuth Integration (Future)

Currently disabled. To enable:

1. Set up OAuth provider (GitHub, Google, etc.)
2. Register redirect URI: `https://yourdomain.com/auth/callback`
3. Add provider configuration to backend
4. Implement OAuth flow:
   ```tsx
   const loginWithGitHub = async () => {
     window.location.href = `https://github.com/login/oauth/authorize?client_id=...`;
   };
   ```
5. Handle callback:
   ```ts
   app.get("/auth/callback", (req, res) => {
     // Exchange code for token
     // Create session
     // Redirect to dashboard
   });
   ```

---

## Production Deployment

### Environment Variables

**Backend (.env)**
```
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://yourdomain.com
```

**Frontend (.env.production)**
```
VITE_API_URL=https://api.yourdomain.com
```

### Cookie Configuration

For production, cookies automatically set:
- `Secure=true` (HTTPS only)
- `SameSite=Lax` (CSRF protection)
- `HttpOnly=true` (JS cannot access)
- `MaxAge=604800000` (7 days)

### HTTPS Required

In production:
- All requests must be HTTPS
- Secure flag prevents HTTP transmission
- Cookies sent only over encrypted connection

### Session Storage

Current: In-memory (lost on server restart)
Recommended: PostgreSQL, Redis, or MongoDB

Upgrade:
```ts
// server/src/services/sessions.ts
export async function getSession(sessionId: string) {
  return await db.sessions.findOne({ id: sessionId });
}

export async function createSession(user) {
  return await db.sessions.create({
    id: generateId(),
    userId: user.id,
    email: user.email,
    createdAt: new Date(),
  });
}
```

---

## Troubleshooting

### "No active session" on every request

**Cause**: Cookie not being sent
**Solution**: Check CORS credentials are included, use `credentials: 'include'`

### Session expires immediately

**Cause**: Session timeout too short
**Solution**: Increase `SESSION_TIMEOUT` in `server/src/routes/auth.ts`

### Can't update profile

**Cause**: Session invalid or expired
**Solution**: Log out and log back in

### Still logged in after logout

**Cause**: Browser cache
**Solution**: Clear site data: Dev Tools → Application → Clear Storage

---

## Testing

### Manual Testing

1. **Login**: Enter email, click continue
2. **Persist**: Reload page, check still logged in
3. **Update Profile**: Change name/email, save
4. **Logout**: Click logout, redirected to login
5. **Multi-device**: Log in on different browser, independent sessions

### Automated Testing

```tsx
// tests/auth.test.ts
import { renderHook, act, waitFor } from "@testing-library/react";
import { useAuth } from "@/context/AuthContext";

test("login creates session", async () => {
  const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });
  
  await act(async () => {
    await result.current.login("test@example.com");
  });

  await waitFor(() => {
    expect(result.current.user?.email).toBe("test@example.com");
    expect(result.current.isAuthenticated).toBe(true);
  });
});
```

