/**
 * DevPulse Backend Server
 * - Secure Firestore access (no exposed API keys)
 * - Session management
 * - Data aggregation
 */

import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorHandler } from "@/middleware/errorHandler";
import logsRouter from "@/routes/logs";
import authRouter from "@/routes/auth";

const app = express();
const PORT = process.env.PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
const NODE_ENV = process.env.NODE_ENV || "development";

// ─── Middleware ────────────────────────────────────────────────────────────

// CORS configuration — only allow frontend
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true, // Allow cookies
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type"],
  })
);

// Parse JSON
app.use(express.json());

// Parse cookies
app.use(cookieParser());

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ─── Health check ──────────────────────────────────────────────────────────

app.get("/health", (_req, res) => {
  res.json({ status: "ok", environment: NODE_ENV });
});

// ─── Routes ────────────────────────────────────────────────────────────────

// Logs API
app.use("/api/logs", logsRouter);

// Auth API
app.use("/api/auth", authRouter);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ─── Error handling ────────────────────────────────────────────────────────

// Global error handler (must be last)
app.use(errorHandler);

// ─── Server startup ────────────────────────────────────────────────────────

if (!process.env.FIREBASE_PROJECT_ID) {
  console.error("❌ FIREBASE_PROJECT_ID not set in .env");
  process.exit(1);
}

if (!process.env.FIREBASE_PRIVATE_KEY) {
  console.error("❌ FIREBASE_PRIVATE_KEY not set in .env");
  process.exit(1);
}

if (!process.env.FIREBASE_CLIENT_EMAIL) {
  console.error("❌ FIREBASE_CLIENT_EMAIL not set in .env");
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`\n✅ DevPulse Backend Server`);
  console.log(`📍 http://localhost:${PORT}`);
  console.log(`🌐 Frontend: ${FRONTEND_URL}`);
  console.log(`🔧 Environment: ${NODE_ENV}\n`);
});
