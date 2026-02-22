// src/controllers/adminController.ts - Admin panel controller
import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import adminService from "../services/adminService";
import walletService from "../services/walletService";
import { sendSuccess, sendError } from "../utils/response";
import { asyncHandler } from "../middleware/errorHandler";

export const getDashboardStats = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const stats = await adminService.getDashboardStats();

    sendSuccess(res, 200, "Dashboard stats retrieved", stats);
  }
);

export const getAllUsers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page = "1", limit = "20" } = req.query;

  const result = await adminService.getAllUsers(
    parseInt(page as string),
    parseInt(limit as string)
  );

  sendSuccess(res, 200, "Users retrieved", result);
});

export const getPendingJobs = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page = "1", limit = "20" } = req.query;

  const result = await adminService.getPendingJobs(
    parseInt(page as string),
    parseInt(limit as string)
  );

  sendSuccess(res, 200, "Pending jobs retrieved", result);
});

export const approveJob = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return sendError(res, 401, "Admin not authenticated");
  }

  const { jobId } = req.params;
  const job = await adminService.approveJob(jobId, req.userId);

  sendSuccess(res, 200, "Job approved", job);
});

export const rejectJob = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return sendError(res, 401, "Admin not authenticated");
  }

  const { jobId } = req.params;
  const { reason } = req.body;

  const job = await adminService.rejectJob(jobId, reason, req.userId);

  sendSuccess(res, 200, "Job rejected", job);
});

export const getPendingWithdrawals = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { page = "1", limit = "20" } = req.query;

    const result = await adminService.getPendingWithdrawals(
      parseInt(page as string),
      parseInt(limit as string)
    );

    sendSuccess(res, 200, "Pending withdrawals retrieved", result);
  }
);

export const approveWithdrawal = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    if (!req.userId) {
      return sendError(res, 401, "Admin not authenticated");
    }

    const { withdrawalId } = req.params;
    const withdrawal = await walletService.approveWithdrawal(withdrawalId, req.userId);

    sendSuccess(res, 200, "Withdrawal approved", withdrawal);
  }
);

export const rejectWithdrawal = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    if (!req.userId) {
      return sendError(res, 401, "Admin not authenticated");
    }

    const { withdrawalId } = req.params;
    const { reason } = req.body;

    const withdrawal = await walletService.rejectWithdrawal(withdrawalId, req.userId, reason);

    sendSuccess(res, 200, "Withdrawal rejected", withdrawal);
  }
);

export const updatePlatformSettings = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    if (!req.userId) {
      return sendError(res, 401, "Admin not authenticated");
    }

    const { commissionPercentage, withdrawalFee, minWithdrawal, maxWithdrawal, maintenanceMode } =
      req.body;

    const settings = await adminService.updatePlatformSettings(
      {
        commissionPercentage,
        withdrawalFee,
        minWithdrawal,
        maxWithdrawal,
        maintenanceMode,
      },
      req.userId
    );

    sendSuccess(res, 200, "Platform settings updated", settings);
  }
);

export const getAnalytics = asyncHandler(async (req: AuthRequest, res: Response) => {
  const analytics = await adminService.getAnalytics();

  sendSuccess(res, 200, "Analytics retrieved", analytics);
});
