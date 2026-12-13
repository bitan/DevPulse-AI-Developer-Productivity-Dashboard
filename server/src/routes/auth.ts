/**
 * Authentication routes
 * POST /api/auth/login - Login with email
 * GET /api/auth/session - Check session status
 * POST /api/auth/logout - Logout
 * PUT /api/auth/profile - Update user profile
 */

import { Router, Request, Response } from "express";
import { asyncHandler } from "@/middleware/errorHandler";

const router = Router();

// Simple in-memory session store (replace with database in production)
interface Session {
  email: string;
  name: string;
  createdAt: Date;
  lastActivity: Date;
}

const sessions = new Map<string, Session>();

// Session timeout: 7 days
const SESSION_TIMEOUT = 7 * 24 * 60 * 60 * 1000;

function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substring(7)}`;
}

function isSessionValid(session: Session): boolean {
  const now = new Date();
  const age = now.getTime() - session.createdAt.getTime();
  return age < SESSION_TIMEOUT;
}

/**
 * POST /api/auth/login
 * Login with email (no password required for MVP)
 */
router.post(
  "/login",
  asyncHandler(async (req: Request, res: Response) => {
    console.log("[AUTH] POST /login - body:", req.body);
    
    const { email } = req.body;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      console.log("[AUTH] Invalid email:", email);
      res.status(400).json({
        error: { message: "Invalid email format", code: "INVALID_EMAIL" },
      });
      return;
    }

    // Create session
    const sessionId = generateSessionId();
    const name = email.split("@")[0];
    const now = new Date();

    sessions.set(sessionId, {
      email,
      name,
      createdAt: now,
      lastActivity: now,
    });

    console.log("[AUTH] Session created:", sessionId, "for email:", email);

    // Set secure cookie (HttpOnly, Secure in production)
    res.cookie("devpulse_session", sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_TIMEOUT,
    });

    console.log("[AUTH] Sending login response");
    res.status(200).json({
      user: { email, name },
      sessionId,
    });
  })
);

/**
 * GET /api/auth/session
 * Check if user has valid session
 */
router.get(
  "/session",
  asyncHandler(async (req: Request, res: Response) => {
    const sessionId = req.cookies?.devpulse_session;

    if (!sessionId || !sessions.has(sessionId)) {
      res.status(401).json({
        error: { message: "No active session", code: "NO_SESSION" },
      });
      return;
    }

    const session = sessions.get(sessionId);
    if (!session || !isSessionValid(session)) {
      sessions.delete(sessionId);
      res.clearCookie("devpulse_session");
      res.status(401).json({
        error: { message: "Session expired", code: "SESSION_EXPIRED" },
      });
      return;
    }

    // Update last activity
    session.lastActivity = new Date();

    res.status(200).json({
      user: {
        email: session.email,
        name: session.name,
      },
    });
  })
);

/**
 * PUT /api/auth/profile
 * Update user profile (name, email)
 */
router.put(
  "/profile",
  asyncHandler(async (req: Request, res: Response) => {
    const sessionId = req.cookies?.devpulse_session;
    const { name, email } = req.body;

    if (!sessionId || !sessions.has(sessionId)) {
      res.status(401).json({
        error: { message: "Unauthorized", code: "UNAUTHORIZED" },
      });
      return;
    }

    const session = sessions.get(sessionId);
    if (!session || !isSessionValid(session)) {
      sessions.delete(sessionId);
      res.clearCookie("devpulse_session");
      res.status(401).json({
        error: { message: "Session expired", code: "SESSION_EXPIRED" },
      });
      return;
    }

    // Update profile
    if (name && typeof name === "string") {
      session.name = name.trim();
    }
    if (email && typeof email === "string" && email.includes("@")) {
      session.email = email.toLowerCase();
    }

    res.status(200).json({
      user: {
        email: session.email,
        name: session.name,
      },
    });
  })
);

/**
 * POST /api/auth/logout
 * Invalidate session
 */
router.post(
  "/logout",
  asyncHandler(async (req: Request, res: Response) => {
    const sessionId = req.cookies?.devpulse_session;

    if (sessionId && sessions.has(sessionId)) {
      sessions.delete(sessionId);
    }

    res.clearCookie("devpulse_session");
    res.status(200).json({ success: true });
  })
);

export default router;
