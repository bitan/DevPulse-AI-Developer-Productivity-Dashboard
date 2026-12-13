/**
 * Firestore service — server-side client
 * Uses Firebase Admin SDK to securely access Firestore
 * API keys and credentials are NOT exposed to the browser
 * 
 * For local development without Firebase, uses mock data
 */

import admin from "firebase-admin";

let db: any;
let isUsingMockData = false;

// Try to initialize Firebase Admin
try {
  const serviceAccount = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  };

  if (serviceAccount.privateKey && serviceAccount.projectId && serviceAccount.clientEmail) {
    try {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
      });
      db = admin.firestore();
      console.log("✅ Firebase initialized");
    } catch (error: any) {
      // App already initialized
      if (error.code !== "app/duplicate-app") {
        throw error;
      }
      db = admin.firestore();
      console.log("✅ Firebase already initialized");
    }
  } else {
    console.log("⚠️ Firebase credentials incomplete, using mock data for local development");
    isUsingMockData = true;
  }
} catch (error) {
  console.log("⚠️ Firebase initialization failed, using mock data for local development");
  isUsingMockData = true;
}
const COLLECTION = process.env.FIREBASE_COLLECTION || "devpulse_commands";

// Mock data for local development
const mockLogs: LogEntry[] = [
  { id: "1", command: "npm run dev", toolType: "npm", timestamp: new Date(Date.now() - 1800000).toISOString(), hostname: "yoga-laptop", cwd: "/workspace", exitCode: 0, status: "success", errorOutput: "", success: true },
  { id: "2", command: "git commit -m 'fix: auth issues'", toolType: "git", timestamp: new Date(Date.now() - 1200000).toISOString(), hostname: "yoga-laptop", cwd: "/workspace", exitCode: 0, status: "success", errorOutput: "", success: true },
  { id: "3", command: "npm run build", toolType: "npm", timestamp: new Date(Date.now() - 900000).toISOString(), hostname: "yoga-laptop", cwd: "/workspace", exitCode: 1, status: "failed", errorOutput: "Build failed: webpack compilation error", success: false },
  { id: "4", command: "git push origin main", toolType: "git", timestamp: new Date(Date.now() - 600000).toISOString(), hostname: "yoga-laptop", cwd: "/workspace", exitCode: 0, status: "success", errorOutput: "", success: true },
  { id: "5", command: "npm run test", toolType: "npm", timestamp: new Date(Date.now() - 300000).toISOString(), hostname: "yoga-laptop", cwd: "/workspace", exitCode: 0, status: "success", errorOutput: "", success: true },
  { id: "6", command: "docker build -t devpulse .", toolType: "docker", timestamp: new Date(Date.now() - 150000).toISOString(), hostname: "yoga-laptop", cwd: "/workspace", exitCode: 1, status: "failed", errorOutput: "denied: requested access to the resource is denied", success: false },
  { id: "7", command: "npm run lint", toolType: "npm", timestamp: new Date(Date.now() - 60000).toISOString(), hostname: "yoga-laptop", cwd: "/workspace", exitCode: 0, status: "success", errorOutput: "", success: true },
];

export interface LogEntry {
  id: string;
  command: string;
  toolType: string;
  timestamp: string;
  hostname: string;
  cwd: string;
  exitCode?: number;        // ← NEW: 0 = success, non-zero = failure
  status?: string;          // ← NEW: "success" or "failed"
  errorOutput?: string;     // ← NEW: Error message if failed
  success?: boolean;        // ← NEW: Boolean for easy filtering
}

/**
 * Fetch all logs from Firestore
 * Returns sorted by timestamp (newest first)
 */
export async function getAllLogs(): Promise<LogEntry[]> {
  if (isUsingMockData) {
    console.log("📊 Returning mock logs for local development");
    return mockLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  try {
    const snapshot = await db.collection(COLLECTION)
      .orderBy("timestamp", "desc")
      .limit(1000) // Limit for safety
      .get();

    return snapshot.docs.map((doc: any) => ({
      id: doc.id,
      command: doc.data().command ?? "",
      toolType: doc.data().toolType ?? "other",
      timestamp: doc.data().timestamp ?? "",
      hostname: doc.data().hostname ?? "",
      cwd: doc.data().cwd ?? "",
      exitCode: doc.data().exitCode ?? 0,
      status: doc.data().status ?? "success",
      errorOutput: doc.data().errorOutput ?? "",
      success: doc.data().success ?? true
    }));
  } catch (error) {
    console.error("Error fetching logs from Firestore:", error);
    throw error;
  }
}

/**
 * Fetch logs within a date range
 */
export async function getLogsByDateRange(
  startDate: Date,
  endDate: Date
): Promise<LogEntry[]> {
  if (isUsingMockData) {
    return mockLogs.filter(log => {
      const logDate = new Date(log.timestamp);
      return logDate >= startDate && logDate <= endDate;
    }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  try {
    const snapshot = await db.collection(COLLECTION)
      .where("timestamp", ">=", startDate.toISOString())
      .where("timestamp", "<=", endDate.toISOString())
      .orderBy("timestamp", "desc")
      .get();

    return snapshot.docs.map((doc: any) => ({
      id: doc.id,
      command: doc.data().command ?? "",
      toolType: doc.data().toolType ?? "other",
      timestamp: doc.data().timestamp ?? "",
      hostname: doc.data().hostname ?? "",
      cwd: doc.data().cwd ?? "",
      exitCode: doc.data().exitCode ?? 0,
      status: doc.data().status ?? "success",
      errorOutput: doc.data().errorOutput ?? "",
      success: doc.data().success ?? true
    }));
  } catch (error) {
    console.error("Error fetching logs by date range:", error);
    throw error;
  }
}

/**
 * Get basic statistics from logs
 * Pre-computed server-side for performance
 */
export async function getLogStats(logs: LogEntry[]) {
  const activeDays = new Set(logs.map((l) => l.timestamp.slice(0, 10))).size;
  const toolCounts = logs.reduce<Record<string, number>>((acc, l) => {
    acc[l.toolType] = (acc[l.toolType] ?? 0) + 1;
    return acc;
  }, {});

  const topTool = Object.entries(toolCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";
  const uniqueHosts = new Set(logs.map((l) => l.hostname).filter(Boolean)).size;

  return {
    totalCommands: logs.length,
    activeDays,
    topTool,
    uniqueHosts,
  };
}

/**
 * Build daily activity chart data
 */
export function buildDailyActivity(logs: LogEntry[]) {
  const byDate = logs.reduce<Record<string, { date: string; commands: number }>>((acc, log) => {
    if (!log.timestamp) return acc;
    const date = log.timestamp.slice(0, 10);
    if (!acc[date]) acc[date] = { date, commands: 0 };
    acc[date].commands += 1;
    return acc;
  }, {});
  return Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Build tool usage chart data
 */
export function buildToolUsage(logs: LogEntry[]) {
  const byTool = logs.reduce<Record<string, { tool: string; count: number }>>((acc, log) => {
    const tool = log.toolType || "other";
    if (!acc[tool]) acc[tool] = { tool, count: 0 };
    acc[tool].count += 1;
    return acc;
  }, {});
  return Object.values(byTool).sort((a, b) => b.count - a.count);
}
