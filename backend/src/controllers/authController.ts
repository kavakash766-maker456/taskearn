// src/controllers/authController.ts - Authentication controller
import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import authService from "../services/authService";
import { registerSchema, loginSchema } from "../utils/validators";
import { sendSuccess, sendError } from "../utils/response";
import { asyncHandler } from "../middleware/errorHandler";

export const register = asyncHandler(async (req: AuthRequest, res: Response) => {
  const validatedData = registerSchema.parse(req.body);
  const result = await authService.register(validatedData);

  sendSuccess(res, 201, "Registration successful", {
    user: result.user,
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
  });
});

export const login = asyncHandler(async (req: AuthRequest, res: Response) => {
  const validatedData = loginSchema.parse(req.body);
  const result = await authService.login(validatedData);

  sendSuccess(res, 200, "Login successful", {
    user: result.user,
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
  });
});

export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return sendError(res, 401, "User not authenticated");
  }

  await authService.logout(req.userId);
  sendSuccess(res, 200, "Logout successful");
});

export const refreshToken = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { refreshToken } = req.body;
    const result = await authService.refreshToken(refreshToken);

    sendSuccess(res, 200, "Token refreshed", {
      accessToken: result.accessToken,
    });
  }
);

export const verifyEmail = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { token } = req.body;
    await authService.verifyEmail(token);

    sendSuccess(res, 200, "Email verified successfully");
  }
);

export const requestPasswordReset = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { email } = req.body;
    const result = await authService.requestPasswordReset(email);

    sendSuccess(res, 200, "Password reset email sent", result);
  }
);

export const resetPassword = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { resetToken, newPassword } = req.body;
    const result = await authService.resetPassword(resetToken, newPassword);

    sendSuccess(res, 200, "Password reset successful", result);
  }
);
