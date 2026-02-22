// src/routes/users.ts - User profile routes
import { Router } from "express";
import {
  getProfile,
  updateProfile,
  getReferralCode,
  applyReferralCode,
  enableTwoFactor,
  disableTwoFactor,
  getActivityLog,
} from "../controllers/userController";
import { authMiddleware } from "../middleware/auth";

const router = Router();

/**
 * @swagger
 * /api/users/profile:
 *   get:
 *     summary: Get user profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 */
router.get("/profile", authMiddleware, getProfile);

/**
 * @swagger
 * /api/users/profile:
 *   put:
 *     summary: Update user profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 */
router.put("/profile", authMiddleware, updateProfile);

/**
 * @swagger
 * /api/users/referral:
 *   get:
 *     summary: Get referral code
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 */
router.get("/referral", authMiddleware, getReferralCode);

router.post("/referral/apply", authMiddleware, applyReferralCode);
router.post("/2fa/enable", authMiddleware, enableTwoFactor);
router.post("/2fa/disable", authMiddleware, disableTwoFactor);
router.get("/activity-log", authMiddleware, getActivityLog);

export default router;
