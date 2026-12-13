/**
 * Express error handling middleware
 * Catches errors and returns consistent JSON responses
 */

import { Request, Response, NextFunction } from "express";

export interface APIError extends Error {
  status?: number;
  code?: string;
}

/**
 * Global error handler middleware
 * Must be registered LAST in Express app
 */
export function errorHandler(
  error: APIError,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error("[ERROR]", error.message, error);

  const status = error.status || 500;
  const message = error.message || "Internal server error";
  const code = error.code || "INTERNAL_ERROR";

  res.status(status).json({
    error: {
      message,
      code,
      status,
    },
  });
}

/**
 * Async route wrapper — catches promise rejections
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
