import { lazy, Suspense } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { queryClient } from "@/lib/queryClient";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { PageErrorFallback } from "@/components/PageErrorFallback";
import { errorLogger } from "@/lib/errorLogger";
import { ConnectionStatus } from "@/components/errors";

const Login     = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Projects  = lazy(() => import("./pages/Projects"));
const Settings  = lazy(() => import("./pages/Settings"));
const Logs      = lazy(() => import("./pages/Logs"));
const Insights  = lazy(() => import("./pages/Insights"));
const Favorites = lazy(() => import("./pages/Favorites"));
const NotFound  = lazy(() => import("./pages/NotFound"));

function PageLoader() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}

function Protected({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}

/**
 * Page wrapper with error boundary
 */
function PageWithErrorBoundary({
  children,
  pageName,
}: {
  children: React.ReactNode;
  pageName: string;
}) {
  return (
    <ErrorBoundary
      fallback={(error) => <PageErrorFallback error={error} pageName={pageName} />}
      onError={(error, errorInfo) => {
        errorLogger.logError(error, {
          page: pageName,
          componentStack: errorInfo.componentStack,
        });
      }}
    >
      {children}
    </ErrorBoundary>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <ThemeProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <ConnectionStatus />
            <ErrorBoundary
              fallback={(error) => <PageErrorFallback error={error} pageName="App" />}
              onError={(error) => {
                errorLogger.logError(error, { context: "app-level" });
              }}
            >
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  {/* Public */}
                  <Route path="/" element={<Navigate to="/login" replace />} />
                  <Route
                    path="/login"
                    element={
                      <PageWithErrorBoundary pageName="Login">
                        <Login />
                      </PageWithErrorBoundary>
                    }
                  />

                  {/* Protected */}
                  <Route
                    path="/dashboard"
                    element={
                      <PageWithErrorBoundary pageName="Dashboard">
                        <Protected>
                          <Dashboard />
                        </Protected>
                      </PageWithErrorBoundary>
                    }
                  />
                  <Route
                    path="/projects"
                    element={
                      <PageWithErrorBoundary pageName="Projects">
                        <Protected>
                          <Projects />
                        </Protected>
                      </PageWithErrorBoundary>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <PageWithErrorBoundary pageName="Settings">
                        <Protected>
                          <Settings />
                        </Protected>
                      </PageWithErrorBoundary>
                    }
                  />
                  <Route
                    path="/logs"
                    element={
                      <PageWithErrorBoundary pageName="Logs">
                        <Protected>
                          <Logs />
                        </Protected>
                      </PageWithErrorBoundary>
                    }
                  />
                  <Route
                    path="/insights"
                    element={
                      <PageWithErrorBoundary pageName="Insights">
                        <Protected>
                          <Insights />
                        </Protected>
                      </PageWithErrorBoundary>
                    }
                  />
                  <Route
                    path="/favorites"
                    element={
                      <PageWithErrorBoundary pageName="Favorites">
                        <Protected>
                          <Favorites />
                        </Protected>
                      </PageWithErrorBoundary>
                    }
                  />

                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
