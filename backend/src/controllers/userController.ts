// src/controllers/userController.ts - User profile and settings controller
import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import userService from "../services/userService";
import { sendSuccess, sendError } from "../utils/response";
import { asyncHandler } from "../middleware/errorHandler";

export const getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return sendError(res, 401, "User not authenticated");
  }

  const profile = await userService.getUserProfile(req.userId);

  sendSuccess(res, 200, "Profile retrieved", profile);
});

export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return sendError(res, 401, "User not authenticated");
  }

  const { firstName, lastName, bio, avatar, country, city, timezone } = req.body;

  const updated = await userService.updateProfile(req.userId, {
    firstName,
    lastName,
    bio,
    avatar,
    country,
    city,
    timezone,
  });

  sendSuccess(res, 200, "Profile updated", updated);
});

export const getReferralCode = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return sendError(res, 401, "User not authenticated");
  }

  const referral = await userService.getReferralCode(req.userId);

  sendSuccess(res, 200, "Referral code retrieved", referral);
});

export const applyReferralCode = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    if (!req.userId) {
      return sendError(res, 401, "User not authenticated");
    }

    const { referralCode } = req.body;
    const user = await userService.applyReferralCode(req.userId, referralCode);

    sendSuccess(res, 200, "Referral code applied", user);
  }
);

export const enableTwoFactor = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return sendError(res, 401, "User not authenticated");
  }

  const { secret } = req.body;
  const result = await userService.enableTwoFactor(req.userId, secret);

  sendSuccess(res, 200, "2FA enabled", result);
});

export const disableTwoFactor = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return sendError(res, 401, "User not authenticated");
  }

  const result = await userService.disableTwoFactor(req.userId);

  sendSuccess(res, 200, "2FA disabled", result);
});

export const getActivityLog = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return sendError(res, 401, "User not authenticated");
  }

  const { page = "1", limit = "20" } = req.query;
  const logs = await userService.getActivityLog(
    req.userId,
    parseInt(page as string),
    parseInt(limit as string)
  );

  sendSuccess(res, 200, "Activity log retrieved", logs);
});
