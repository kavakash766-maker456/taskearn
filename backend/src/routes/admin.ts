// src/routes/admin.ts - Admin panel routes
import { Router } from "express";
import {
  getDashboardStats,
  getAllUsers,
  getPendingJobs,
  approveJob,
  rejectJob,
  getPendingWithdrawals,
  approveWithdrawal,
  rejectWithdrawal,
  updatePlatformSettings,
  getAnalytics,
} from "../controllers/adminController";
import { authMiddleware, requireRole } from "../middleware/auth";

const router = Router();

// Protect all admin routes
router.use(authMiddleware);
router.use(requireRole("ADMIN", "SUPER_ADMIN"));

/**
 * @swagger
 * /api/admin/dashboard:
 *   get:
 *     summary: Get dashboard statistics
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 */
router.get("/dashboard", getDashboardStats);

router.get("/users", getAllUsers);
router.get("/jobs/pending", getPendingJobs);
router.post("/jobs/:jobId/approve", approveJob);
router.post("/jobs/:jobId/reject", rejectJob);

router.get("/withdrawals/pending", getPendingWithdrawals);
router.post("/withdrawals/:withdrawalId/approve", approveWithdrawal);
router.post("/withdrawals/:withdrawalId/reject", rejectWithdrawal);

router.put("/settings", updatePlatformSettings);
router.get("/analytics", getAnalytics);

export default router;
