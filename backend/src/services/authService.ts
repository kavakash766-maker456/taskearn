// src/services/authService.ts - Authentication service
import prisma from "../config/database";
import redis from "../config/redis";
import { hashPassword, comparePassword } from "../utils/password";
import { generateAccessToken, generateRefreshToken } from "../utils/jwt";
import {
  UnauthorizedError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../utils/errors";
import { RegisterInput, LoginInput } from "../utils/validators";
import { nanoid } from "nanoid";

export class AuthService {
  async register(data: RegisterInput) {
    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new ConflictError("Email already registered");
    }

    // Check if username already exists
    const existingUsername = await prisma.user.findUnique({
      where: { username: data.username },
    });

    if (existingUsername) {
      throw new ConflictError("Username already taken");
    }

    // Hash password
    const hashedPassword = await hashPassword(data.password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        username: data.username,
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
        referralCode: nanoid(8).toUpperCase(),
      },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
      },
    });

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: "WORKER",
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: "WORKER",
    });

    // Store refresh token in Redis
    await redis.setex(`refresh_token:${user.id}`, 30 * 24 * 60 * 60, refreshToken);

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  async login(data: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw new UnauthorizedError("Invalid credentials");
    }

    // Check if user is suspended
    if (user.isSuspended) {
      throw new UnauthorizedError("Account suspended: " + user.suspensionReason);
    }

    const isPasswordValid = await comparePassword(data.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedError("Invalid credentials");
    }

    // Create activity log
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        activityType: "LOGIN",
        description: "User logged in",
      },
    });

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Store refresh token
    await redis.setex(`refresh_token:${user.id}`, 30 * 24 * 60 * 60, refreshToken);

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
      },
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(refreshToken: string) {
    const payload = await redis.get(`refresh_token:*`);
    if (!payload) {
      throw new UnauthorizedError("Invalid refresh token");
    }

    const user = await prisma.user.findUnique({
      where: { id: payload },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
      },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    const newAccessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken: newAccessToken,
    };
  }

  async logout(userId: string) {
    await redis.del(`refresh_token:${userId}`);
    return { message: "Logged out successfully" };
  }

  async verifyEmail(token: string) {
    const user = await prisma.user.findFirst({
      where: { emailVerificationToken: token },
    });

    if (!user) {
      throw new NotFoundError("Invalid verification token");
    }

    if (user.emailVerificationExpire && new Date() > user.emailVerificationExpire) {
      throw new ValidationError("Token expired");
    }

    // Mark email as verified
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpire: null,
      },
    });

    return { message: "Email verified successfully" };
  }

  async requestPasswordReset(email: string) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    // Generate reset token
    const resetToken = nanoid(32);
    const resetExpire = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour

    // Store in Redis
    await redis.setex(`password_reset:${resetToken}`, 3600, user.id);

    return {
      resetToken,
      message: "Password reset link sent",
    };
  }

  async resetPassword(resetToken: string, newPassword: string) {
    const userId = await redis.get(`password_reset:${resetToken}`);

    if (!userId) {
      throw new UnauthorizedError("Invalid or expired reset token");
    }

    const hashedPassword = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    // Delete reset token
    await redis.del(`password_reset:${resetToken}`);

    return { message: "Password reset successfully" };
  }
}

export default new AuthService();
