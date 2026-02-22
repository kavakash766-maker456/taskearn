// src/utils/response.ts - Standard API response structure
import { Response } from "express";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export const sendSuccess = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data?: T
) => {
  const response: ApiResponse<T> = {
    success: true,
    message,
    ...(data && { data }),
  };
  res.status(statusCode).json(response);
};

export const sendError = (
  res: Response,
  statusCode: number,
  message: string,
  error?: string
) => {
  const response: ApiResponse<null> = {
    success: false,
    message,
    ...(error && { error }),
  };
  res.status(statusCode).json(response);
};
