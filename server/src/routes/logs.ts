/**
 * Logs API routes
 * GET /api/logs - Fetch all logs
 * GET /api/logs/stats - Get pre-computed statistics
 */

import { Router, Request, Response } from "express";
import {
  getAllLogs,
  getLogStats,
  buildDailyActivity,
  buildToolUsage,
} from "@/services/firestore";
import { asyncHandler } from "@/middleware/errorHandler";

const router = Router();

/**
 * GET /api/logs
 * Fetch all logs (no authentication required, but could be added)
 * Returns: { logs: LogEntry[], isLive: boolean, error: null }
 */
router.get(
  "/",
  asyncHandler(async (_req: Request, res: Response) => {
    const logs = await getAllLogs();

    // Compute aggregations server-side
    const stats = await getLogStats(logs);
    const dailyActivity = buildDailyActivity(logs);
    const toolUsage = buildToolUsage(logs);

    res.json({
      logs,
      stats,
      dailyActivity,
      toolUsage,
      isLive: true,
      error: null,
    });
  })
);

/**
 * GET /api/logs/stats
 * Quick endpoint for just statistics (lighter weight)
 * Returns: { stats, dailyActivity, toolUsage }
 */
router.get(
  "/stats",
  asyncHandler(async (_req: Request, res: Response) => {
    const logs = await getAllLogs();
    const stats = await getLogStats(logs);
    const dailyActivity = buildDailyActivity(logs);
    const toolUsage = buildToolUsage(logs);

    res.json({
      stats,
      dailyActivity,
      toolUsage,
    });
  })
);

export default router;
