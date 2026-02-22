// src/services/userService.ts - User management service
import prisma from "../config/database";
import { NotFoundError, ValidationError } from "../utils/errors";
import { nanoid } from "nanoid";

export class UserService {
  async getUserProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        avatar: true,
        bio: true,
        role: true,
        rating: true,
        totalJobs: true,
        completedJobs: true,
        country: true,
        city: true,
        walletBalance: true,
        totalEarnings: true,
        emailVerified: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    return user;
  }

  async updateProfile(
    userId: string,
    data: {
      firstName?: string;
      lastName?: string;
      bio?: string;
      avatar?: string;
      country?: string;
      city?: string;
      timezone?: string;
    }
  ) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...data,
      },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        avatar: true,
        bio: true,
      },
    });

    return user;
  }

  async getReferralCode(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        referralCode: true,
        totalReferralEarnings: true,
      },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    return user;
  }

  async applyReferralCode(userId: string, referralCode: string) {
    const referrer = await prisma.user.findUnique({
      where: { referralCode },
    });

    if (!referrer) {
      throw new NotFoundError("Invalid referral code");
    }

    if (referrer.id === userId) {
      throw new ValidationError("Cannot use own referral code");
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        referrerUserId: referrer.id,
      },
    });

    return user;
  }

  async enableTwoFactor(userId: string, secret: string) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        twoFASecret: secret,
        twoFAEnabled: true,
      },
    });

    return { message: "2FA enabled successfully" };
  }

  async disableTwoFactor(userId: string) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        twoFASecret: null,
        twoFAEnabled: false,
      },
    });

    return { message: "2FA disabled successfully" };
  }

  async getActivityLog(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const logs = await prisma.activityLog.findMany({
      where: { userId },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    });

    const total = await prisma.activityLog.count({ where: { userId } });

    return {
      logs,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        current: page,
      },
    };
  }

  async suspendUser(userId: string, reason: string, adminId: string) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        isSuspended: true,
        suspensionReason: reason,
        suspensionDate: new Date(),
      },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: adminId,
        action: "USER_SUSPENDED",
        entityType: "User",
        entityId: userId,
        newValue: reason,
      },
    });

    return user;
  }

  async unsuspendUser(userId: string, adminId: string) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        isSuspended: false,
        suspensionReason: null,
        suspensionDate: null,
      },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: adminId,
        action: "USER_UNSUSPENDED",
        entityType: "User",
        entityId: userId,
      },
    });

    return user;
  }

  async changeUserRole(userId: string, newRole: string, adminId: string) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        role: newRole as any,
      },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: adminId,
        action: "USER_ROLE_CHANGED",
        entityType: "User",
        entityId: userId,
        newValue: newRole,
      },
    });

    return user;
  }
}

export default new UserService();
