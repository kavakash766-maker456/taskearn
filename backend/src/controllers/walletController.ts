// src/controllers/walletController.ts - Wallet and payment controller
import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import walletService from "../services/walletService";
import { withdrawalSchema } from "../utils/validators";
import { sendSuccess, sendError } from "../utils/response";
import { asyncHandler } from "../middleware/errorHandler";

export const getBalance = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return sendError(res, 401, "User not authenticated");
  }

  const balance = await walletService.getWalletBalance(req.userId);

  sendSuccess(res, 200, "Balance retrieved", balance);
});

export const depositFunds = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return sendError(res, 401, "User not authenticated");
  }

  const { amount, paymentMethodId } = req.body;
  const result = await walletService.depositFunds(req.userId, amount, paymentMethodId);

  sendSuccess(res, 200, "Deposit successful", result);
});

export const requestWithdrawal = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    if (!req.userId) {
      return sendError(res, 401, "User not authenticated");
    }

    const validatedData = withdrawalSchema.parse(req.body);
    const withdrawal = await walletService.requestWithdrawal(
      req.userId,
      validatedData.amount,
      validatedData.bankDetails || ""
    );

    sendSuccess(res, 201, "Withdrawal request submitted", withdrawal);
  }
);

export const getTransactionHistory = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    if (!req.userId) {
      return sendError(res, 401, "User not authenticated");
    }

    const { page = "1", limit = "20" } = req.query;
    const result = await walletService.getTransactionHistory(
      req.userId,
      parseInt(page as string),
      parseInt(limit as string)
    );

    sendSuccess(res, 200, "Transaction history retrieved", result);
  }
);
