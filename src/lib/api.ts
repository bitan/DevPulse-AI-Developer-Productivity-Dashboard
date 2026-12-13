/**
 * API Client for DevPulse Backend
 * All requests go through this client with validation
 * Base URL: /api (proxied through Vite dev server or same-origin in production)
 */

import { validateLogsResponse, validateSessionResponse, validateLoginResponse } from "./schemas";

const API_BASE = "/api";

interface RequestOptions extends RequestInit {
  skipCredentials?: boolean;
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { skipCredentials = false, ...fetchOptions } = options;

  const url = `${API_BASE}${endpoint}`;
  
  console.log("[API Request]", {
    method: fetchOptions.method || "GET",
    url,
    fullUrl: `${window.location.origin}${url}`,
  });

  const response = await fetch(url, {
    ...fetchOptions,
    credentials: skipCredentials ? "omit" : "include", // Include cookies
    headers: {
      "Content-Type": "application/json",
      ...fetchOptions.headers,
    },
  });

  console.log("[API Response]", {
    url,
    status: response.status,
    ok: response.ok,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({
      error: { message: `HTTP ${response.status}`, code: "HTTP_ERROR" },
    }));
    const errorMessage =
      errorBody.error?.message ||
      errorBody.message ||
      `HTTP ${response.status}`;
    throw new Error(errorMessage);
  }

  return response.json();
}

// ─── Logs API ──────────────────────────────────────────────────────────────

export interface LogsResponse {
  logs: Array<{
    id: string;
    command: string;
    toolType: string;
    timestamp: string;
    hostname: string;
    cwd: string;
  }>;
  stats: {
    totalCommands: number;
    activeDays: number;
    topTool: string;
    uniqueHosts: number;
  };
  dailyActivity: Array<{ date: string; commands: number }>;
  toolUsage: Array<{ tool: string; count: number }>;
  isLive: boolean;
  error: string | null;
}

export async function fetchLogs(): Promise<LogsResponse> {
  const data = await apiRequest("/logs");
  return validateLogsResponse(data);
}

// ─── Auth API ──────────────────────────────────────────────────────────────

export interface User {
  email: string;
  name: string;
}

export interface LoginResponse {
  user: User;
  sessionId: string;
}

export interface SessionResponse {
  user: User;
}

export async function loginWithEmail(email: string): Promise<LoginResponse> {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
  return validateLoginResponse(data);
}

export async function checkSession(): Promise<SessionResponse> {
  const data = await apiRequest("/auth/session");
  return validateSessionResponse(data);
}

export async function updateProfile(
  name: string,
  email: string
): Promise<SessionResponse> {
  const data = await apiRequest("/auth/profile", {
    method: "PUT",
    body: JSON.stringify({ name, email }),
  });
  return validateSessionResponse(data);
}

export async function logout(): Promise<{ success: boolean }> {
  return apiRequest("/auth/logout", {
    method: "POST",
  });
}
