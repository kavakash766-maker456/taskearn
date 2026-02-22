// src/services/walletService.ts - Wallet and payment service
import prisma from "../config/database";
import {
  NotFoundError,
  ValidationError,
  ForbiddenError,
} from "../utils/errors";
import config from "../config/env";

export class WalletService {
  async getWalletBalance(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        walletBalance: true,
        totalEarnings: true,
        totalSpent: true,
      },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    return user;
  }

  async depositFunds(userId: string, amount: number, paymentMethodId: string) {
    if (amount <= 0) {
      throw new ValidationError("Amount must be greater than 0");
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    // In production, integrate with Stripe here
    // For now, simulate deposit
    await prisma.user.update({
      where: { id: userId },
      data: {
        walletBalance: {
          increment: amount,
        },
      },
    });

    // Record transaction
    await prisma.transaction.create({
      data: {
        userId,
        amount,
        type: "DEPOSIT",
        description: `Deposit via ${paymentMethodId}`,
        balanceBefore: user.walletBalance,
        balanceAfter: user.walletBalance + amount,
        status: "completed",
        paymentMethod: paymentMethodId,
      },
    });

    return {
      newBalance: user.walletBalance + amount,
      message: "Deposit successful",
    };
  }

  async requestWithdrawal(userId: string, amount: number, bankDetails: string) {
    if (amount < config.platform.minWithdrawal) {
      throw new ValidationError(
        `Minimum withdrawal is ${config.platform.minWithdrawal}`
      );
    }

    if (amount > config.platform.maxWithdrawal) {
      throw new ValidationError(
        `Maximum withdrawal is ${config.platform.maxWithdrawal}`
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    if (user.walletBalance < amount) {
      throw new ValidationError("Insufficient balance");
    }

    // Calculate fee
    const fee = (amount * config.platform.withdrawalFee) / 100;
    const netAmount = amount - fee;

    // Create withdrawal request
    const withdrawal = await prisma.withdrawalRequest.create({
      data: {
        userId,
        amount,
        fee,
        netAmount,
        bankDetails, // Should be encrypted in production
        status: "PENDING",
      },
    });

    // Deduct from wallet (pending)
    await prisma.user.update({
      where: { id: userId },
      data: {
        walletBalance: {
          decrement: amount,
        },
      },
    });

    // Record transaction
    await prisma.transaction.create({
      data: {
        userId,
        amount: -amount,
        type: "WITHDRAWAL",
        description: `Withdrawal request (fee: ${fee})`,
        balanceBefore: user.walletBalance,
        balanceAfter: user.walletBalance - amount,
        status: "pending",
      },
    });

    return withdrawal;
  }

  async approveWithdrawal(withdrawalId: string, adminId: string) {
    const withdrawal = await prisma.withdrawalRequest.findUnique({
      where: { id: withdrawalId },
    });

    if (!withdrawal) {
      throw new NotFoundError("Withdrawal not found");
    }

    if (withdrawal.status !== "PENDING") {
      throw new ValidationError("Can only approve pending withdrawals");
    }

    // Update withdrawal status
    await prisma.withdrawalRequest.update({
      where: { id: withdrawalId },
      data: {
        status: "APPROVED",
        processedAt: new Date(),
        processedBy: adminId,
      },
    });

    return withdrawal;
  }

  async rejectWithdrawal(withdrawalId: string, adminId: string, reason: string) {
    const withdrawal = await prisma.withdrawalRequest.findUnique({
      where: { id: withdrawalId },
    });

    if (!withdrawal) {
      throw new NotFoundError("Withdrawal not found");
    }

    // Refund to wallet
    await prisma.user.update({
      where: { id: withdrawal.userId },
      data: {
        walletBalance: {
          increment: withdrawal.amount,
        },
      },
    });

    // Update withdrawal status
    await prisma.withdrawalRequest.update({
      where: { id: withdrawalId },
      data: {
        status: "REJECTED",
        processedAt: new Date(),
        processedBy: adminId,
        notes: reason,
      },
    });

    return withdrawal;
  }

  async getTransactionHistory(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const transactions = await prisma.transaction.findMany({
      where: { userId },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    });

    const total = await prisma.transaction.count({ where: { userId } });

    return {
      transactions,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        current: page,
      },
    };
  }
}

export default new WalletService();
