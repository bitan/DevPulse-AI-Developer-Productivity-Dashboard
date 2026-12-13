/**
 * Toast helper functions for common notification patterns
 * Provides consistent success, error, and info toasts across the app
 */

import { toast } from "@/hooks/use-toast";

export const toastHelpers = {
  /**
   * Success toast - shown after successful data operations
   */
  success: (title: string, description?: string) => {
    return toast({
      title,
      description,
      variant: "default",
    });
  },

  /**
   * Error toast - shown when operations fail
   */
  error: (title: string, description?: string) => {
    return toast({
      title,
      description,
      variant: "destructive",
    });
  },

  /**
   * Info toast - shown for general notifications
   */
  info: (title: string, description?: string) => {
    return toast({
      title,
      description,
      variant: "default",
    });
  },

  /**
   * Loading toast - shown during async operations
   * Note: Returns toast object so caller can update/dismiss it
   */
  loading: (title: string, description?: string) => {
    return toast({
      title,
      description,
      variant: "default",
    });
  },

  /**
   * Data refresh success
   */
  dataRefreshed: () => {
    return toastHelpers.success("Data refreshed", "Latest updates loaded");
  },

  /**
   * Connection error
   */
  connectionError: (details?: string) => {
    return toastHelpers.error(
      "Connection error",
      details || "Unable to fetch data. Please check your connection."
    );
  },

  /**
   * Validation error
   */
  validationError: (fieldName?: string) => {
    return toastHelpers.error(
      "Validation error",
      fieldName ? `Invalid ${fieldName}` : "Please check your input"
    );
  },

  /**
   * General error with fallback message
   */
  errorWithFallback: (error: unknown, fallback: string = "Something went wrong") => {
    const message =
      error instanceof Error ? error.message : typeof error === "string" ? error : fallback;
    return toastHelpers.error("Error", message);
  },
};
