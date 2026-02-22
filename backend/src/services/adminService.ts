// src/services/adminService.ts - Admin management service
import prisma from "../config/database";
import { NotFoundError, ForbiddenError } from "../utils/errors";

export class AdminService {
  async getDashboardStats() {
    const [totalUsers, activeJobs, totalWithdrawals, , platformSettings] = await Promise.all([
      prisma.user.count(),
      prisma.job.count({ where: { status: "ACTIVE" } }),
      prisma.withdrawalRequest.count({ where: { status: "PENDING" } }),
      prisma.transaction.aggregate({
        _sum: { amount: true },
      }),
      prisma.platformSettings.findFirst(),
    ]);

    return {
      totalUsers,
      activeJobs,
      pendingWithdrawals: totalWithdrawals,
      platformSettings,
    };
  }

  async getAllUsers(page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const users = await prisma.user.findMany({
      skip,
      take: limit,
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        isSuspended: true,
        createdAt: true,
        totalJobs: true,
        completedJobs: true,
        rating: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const total = await prisma.user.count();

    return {
      users,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        current: page,
      },
    };
  }

  async getPendingJobs(page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const jobs = await prisma.job.findMany({
      where: { status: "PENDING_REVIEW" },
      skip,
      take: limit,
      include: {
        employer: {
          select: { id: true, username: true, email: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    const total = await prisma.job.count({
      where: { status: "PENDING_REVIEW" },
    });

    return {
      jobs,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        current: page,
      },
    };
  }

  async approveJob(jobId: string, adminId: string) {
    const job = await prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      throw new NotFoundError("Job not found");
    }

    await prisma.job.update({
      where: { id: jobId },
      data: { status: "ACTIVE" },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: adminId,
        action: "JOB_APPROVED",
        entityType: "Job",
        entityId: jobId,
      },
    });

    return job;
  }

  async rejectJob(jobId: string, reason: string, adminId: string) {
    const job = await prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      throw new NotFoundError("Job not found");
    }

    // Refund employer
    await prisma.user.update({
      where: { id: job.employerId },
      data: {
        walletBalance: {
          increment: job.escrowAmount,
        },
      },
    });

    // Update job
    await prisma.job.update({
      where: { id: jobId },
      data: {
        status: "CANCELLED",
      },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: adminId,
        action: "JOB_REJECTED",
        entityType: "Job",
        entityId: jobId,
        newValue: reason,
      },
    });

    return job;
  }

  async getPendingWithdrawals(page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const withdrawals = await prisma.withdrawalRequest.findMany({
      where: { status: "PENDING" },
      skip,
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
      orderBy: { requestedAt: "asc" },
    });

    const total = await prisma.withdrawalRequest.count({
      where: { status: "PENDING" },
    });

    return {
      withdrawals,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        current: page,
      },
    };
  }

  async updatePlatformSettings(
    data: {
      commissionPercentage?: number;
      withdrawalFee?: number;
      minWithdrawal?: number;
      maxWithdrawal?: number;
      maintenanceMode?: boolean;
    },
    adminId: string
  ) {
    const settings = await prisma.platformSettings.update({
      where: { id: "default" },
      data: {
        ...data,
        updatedBy: adminId,
      },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: adminId,
        action: "PLATFORM_SETTINGS_UPDATED",
        entityType: "PlatformSettings",
        newValue: JSON.stringify(data),
      },
    });

    return settings;
  }

  async getAnalytics() {
    const transactions = await prisma.transaction.groupBy({
      by: ["type"],
      _sum: { amount: true },
      _count: true,
    });

    const topWorkers = await prisma.user.findMany({
      where: { role: "WORKER" },
      orderBy: { totalEarnings: "desc" },
      take: 10,
      select: {
        id: true,
        username: true,
        totalEarnings: true,
        completedJobs: true,
        rating: true,
      },
    });

    const topEmployers = await prisma.user.findMany({
      where: { role: "EMPLOYER" },
      orderBy: { totalSpent: "desc" },
      take: 10,
      select: {
        id: true,
        username: true,
        totalSpent: true,
        totalJobs: true,
      },
    });

    return {
      transactions,
      topWorkers,
      topEmployers,
    };
  }
}

export default new AdminService();
