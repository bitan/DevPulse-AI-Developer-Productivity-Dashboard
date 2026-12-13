import { useState, FormEvent } from "react";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import { Github, Chrome, Loader2, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, login, loginWithProvider, error: authError, clearError } = useAuth();

  const [email, setEmail] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Where to go after login — default to /dashboard
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? "/dashboard";

  // Already logged in — skip the login page
  if (user) {
    return <Navigate to={from} replace />;
  }

  const handleEmailLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    if (!email) {
      setLocalError("Please enter your email");
      return;
    }

    if (!email.includes("@")) {
      setLocalError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);
    try {
      await login(email);
      navigate(from, { replace: true });
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : "Login failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleProviderLogin = async (provider: "github" | "google") => {
    setLocalError(null);
    clearError();
    setIsLoading(true);
    try {
      await loginWithProvider(provider);
      navigate(from, { replace: true });
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : "Login failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const displayError = localError || (authError?.message ?? null);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-full max-w-md px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary mb-4">
            <span className="text-primary-foreground font-bold text-2xl">D</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">Welcome to DevPulse</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Your developer productivity dashboard
          </p>
        </div>

        {/* Login Form */}
        <div className="card-surface p-8">
          {/* Error Alert */}
          {displayError && (
            <div className="mb-4 rounded-lg bg-destructive/10 border border-destructive/30 px-4 py-3 text-sm text-destructive flex items-start gap-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium">{displayError}</p>
              </div>
            </div>
          )}

          {/* OAuth Buttons (Disabled) */}
          <div className="space-y-3 mb-6">
            <button
              onClick={() => handleProviderLogin("github")}
              disabled={true}
              title="OAuth login not yet implemented. Use email login instead."
              className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg bg-muted text-muted-foreground font-medium text-sm border border-border cursor-not-allowed opacity-50"
            >
              <Github className="w-5 h-5" />
              Continue with GitHub (Coming Soon)
            </button>

            <button
              onClick={() => handleProviderLogin("google")}
              disabled={true}
              title="OAuth login not yet implemented. Use email login instead."
              className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg bg-muted text-muted-foreground font-medium text-sm border border-border cursor-not-allowed opacity-50"
            >
              <Chrome className="w-5 h-5" />
              Continue with Google (Coming Soon)
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Email Form */}
          <form onSubmit={handleEmailLogin} className="space-y-3" noValidate>
            <input
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setLocalError(null); // Clear error when user starts typing
              }}
              required
              disabled={isLoading}
              className="w-full px-4 py-3 rounded-lg bg-muted border border-border text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all disabled:opacity-50"
              autoComplete="email"
            />
            <button
              type="submit"
              disabled={isLoading || !email}
              className="w-full px-4 py-3 rounded-lg font-medium text-sm bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isLoading ? "Signing in..." : "Continue with Email"}
            </button>
          </form>

          {/* Terms */}
          <p className="text-[11px] text-muted-foreground text-center mt-6">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>

        {/* Help text */}
        <p className="text-xs text-muted-foreground text-center mt-4">
          First time? Just enter your email to get started.
        </p>
      </div>
    </div>
  );
}
