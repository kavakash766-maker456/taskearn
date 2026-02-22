// src/middleware/errorHandler.ts - Global error handling middleware
import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors";
import { sendError } from "../utils/response";

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error("Error:", err);

  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.message);
  }

  if (err instanceof SyntaxError) {
    return sendError(res, 400, "Invalid JSON");
  }

  // Default error
  sendError(res, 500, "Internal server error", err.message);
};

export const asyncHandler =
  (fn: Function) => (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
