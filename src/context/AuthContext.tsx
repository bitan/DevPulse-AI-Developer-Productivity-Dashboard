import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import {
  loginWithEmail,
  checkSession,
  logout as apiLogout,
  updateProfile as apiUpdateProfile,
  User,
} from "@/lib/api";
import { errorLogger } from "@/lib/errorLogger";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: Error | null;
  login: (email: string) => Promise<void>;
  loginWithProvider: (provider: "github" | "google") => Promise<void>;
  updateProfile: (name: string, email: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  /**
   * Restore session from server on mount
   * Uses HttpOnly cookie set by backend
   */
  useEffect(() => {
    async function restoreSession() {
      try {
        setError(null);
        const response = await checkSession();
        setUser(response.user);
        errorLogger.logInfo("Session restored", { email: response.user.email });
      } catch (err) {
        // No active session (expected on first visit)
        setUser(null);
        if (err instanceof Error && !err.message.includes("No active session")) {
          setError(err);
          errorLogger.logWarning("Failed to restore session", { error: err.message });
        }
      } finally {
        setIsLoading(false);
      }
    }

    restoreSession();
  }, []);

  /**
   * Login with email
   * Backend creates session and sets HttpOnly cookie
   */
  const login = async (email: string) => {
    try {
      if (!email || !email.includes("@")) {
        throw new Error("Please enter a valid email address");
      }

      setError(null);
      const response = await loginWithEmail(email);
      setUser(response.user);
      errorLogger.logInfo("User logged in", { email: response.user.email });
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      errorLogger.logError(error, { action: "login" });
      throw error;
    }
  };

  /**
   * OAuth provider login (not yet implemented)
   */
  const loginWithProvider = async (provider: "github" | "google") => {
    const error = new Error(
      `${provider} OAuth not yet implemented. Use email login instead.`
    );
    setError(error);
    errorLogger.logWarning(`OAuth attempt: ${provider}`, { notImplemented: true });
    throw error;
  };

  /**
   * Update user profile
   * Persisted on backend
   */
  const updateProfile = async (name: string, email: string) => {
    try {
      if (!user) {
        throw new Error("No user logged in");
      }

      setError(null);
      const response = await apiUpdateProfile(name, email);
      setUser(response.user);
      errorLogger.logInfo("Profile updated", { email: response.user.email });
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      errorLogger.logError(error, { action: "updateProfile" });
      throw error;
    }
  };

  /**
   * Logout
   * Clears session on backend and browser
   */
  const logout = async () => {
    try {
      await apiLogout();
      setUser(null);
      setError(null);
      errorLogger.logInfo("User logged out");
    } catch (err) {
      // Even if logout fails, clear local state
      setUser(null);
      const error = err instanceof Error ? err : new Error(String(err));
      errorLogger.logWarning("Logout error (cleared anyway)", { error: error.message });
    }
  };

  const clearError = () => {
    setError(null);
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: user !== null,
    error,
    login,
    loginWithProvider,
    updateProfile,
    logout,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
