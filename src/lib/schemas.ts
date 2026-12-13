/**
 * Zod validation schemas for all data structures
 * Ensures runtime type safety and data validation
 */

import { z } from "zod";

// ─── API Response Types ─────────────────────────────────────────────────────

/**
 * Log entry from API
 */
export const LogEntrySchema = z.object({
  id: z.string(),
  command: z.string().min(1),
  toolType: z.string().min(1),
  timestamp: z.string().datetime(),
  hostname: z.string().min(1),
  cwd: z.string().optional().default(""),
});

export type LogEntry = z.infer<typeof LogEntrySchema>;

/**
 * Statistics from API
 */
export const StatsSchema = z.object({
  totalCommands: z.number().nonnegative(),
  activeDays: z.number().nonnegative(),
  topTool: z.string(),
  uniqueHosts: z.number().nonnegative(),
});

export type Stats = z.infer<typeof StatsSchema>;

/**
 * Daily activity data
 */
export const DailyActivitySchema = z.object({
  date: z.string(),
  commands: z.number().nonnegative(),
});

export type DailyActivity = z.infer<typeof DailyActivitySchema>;

/**
 * Tool usage data
 */
export const ToolUsageSchema = z.object({
  tool: z.string().min(1),
  count: z.number().positive(),
});

export type ToolUsage = z.infer<typeof ToolUsageSchema>;

/**
 * Logs API response
 */
export const LogsResponseSchema = z.object({
  logs: z.array(LogEntrySchema),
  stats: StatsSchema,
  dailyActivity: z.array(DailyActivitySchema),
  toolUsage: z.array(ToolUsageSchema),
  isLive: z.boolean(),
  error: z.string().nullable().default(null),
});

export type LogsResponse = z.infer<typeof LogsResponseSchema>;

/**
 * Paginated logs response
 */
export const PaginatedLogsSchema = LogsResponseSchema.extend({
  page: z.number().positive().default(1),
  pageSize: z.number().positive().default(50),
  total: z.number().nonnegative(),
  hasMore: z.boolean(),
});

export type PaginatedLogs = z.infer<typeof PaginatedLogsSchema>;

// ─── Authentication ────────────────────────────────────────────────────────

/**
 * User object
 */
export const UserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
});

export type User = z.infer<typeof UserSchema>;

/**
 * Login response
 */
export const LoginResponseSchema = z.object({
  user: UserSchema,
  sessionId: z.string(),
});

export type LoginResponse = z.infer<typeof LoginResponseSchema>;

/**
 * Session response
 */
export const SessionResponseSchema = z.object({
  user: UserSchema,
});

export type SessionResponse = z.infer<typeof SessionResponseSchema>;

/**
 * Error response
 */
export const ErrorResponseSchema = z.object({
  error: z.object({
    message: z.string(),
    code: z.string(),
  }),
});

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;

// ─── Validation Functions ──────────────────────────────────────────────────

/**
 * Validate logs response and throw helpful error if invalid
 */
export function validateLogsResponse(data: unknown): LogsResponse {
  try {
    return LogsResponseSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues.map((i: any) => `${i.path.join(".")}: ${i.message}`).join(", ");
      throw new Error(`Invalid logs response: ${issues}`);
    }
    throw error;
  }
}

/**
 * Validate user object
 */
export function validateUser(data: unknown): User {
  try {
    return UserSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issue = (error as z.ZodError).issues[0];
      throw new Error(`Invalid user: ${issue?.message || 'unknown'}`);
    }
    throw error;
  }
}

/**
 * Validate login response
 */
export function validateLoginResponse(data: unknown): LoginResponse {
  try {
    return LoginResponseSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issue = (error as z.ZodError).issues[0];
      throw new Error(`Invalid login response: ${issue?.message || 'unknown'}`);
    }
    throw error;
  }
}

/**
 * Validate session response
 */
export function validateSessionResponse(data: unknown): SessionResponse {
  try {
    return SessionResponseSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issue = (error as z.ZodError).issues[0];
      throw new Error(`Invalid session response: ${issue?.message || 'unknown'}`);
    }
    throw error;
  }
}

// ─── Type Guards ───────────────────────────────────────────────────────────

/**
 * Check if data is a valid LogEntry
 */
export function isLogEntry(data: unknown): data is LogEntry {
  return LogEntrySchema.safeParse(data).success;
}

/**
 * Check if data is a valid User
 */
export function isUser(data: unknown): data is User {
  return UserSchema.safeParse(data).success;
}

/**
 * Check if data is an error response
 */
export function isErrorResponse(data: unknown): data is ErrorResponse {
  return ErrorResponseSchema.safeParse(data).success;
}
