// src/routes/jobs.ts - Job management routes
import { Router } from "express";
import {
  createJob,
  getJob,
  listJobs,
  submitJob,
  approveSubmission,
  rejectSubmission,
  completeJob,
} from "../controllers/jobController";
import { authMiddleware, requireRole } from "../middleware/auth";
import { jobLimiter } from "../middleware/rateLimiter";

const router = Router();

/**
 * @swagger
 * /api/jobs:
 *   post:
 *     summary: Create new job
 *     tags: [Jobs]
 *     security:
 *       - BearerAuth: []
 */
router.post("/", authMiddleware, jobLimiter, createJob);

/**
 * @swagger
 * /api/jobs:
 *   get:
 *     summary: List all jobs with filters
 *     tags: [Jobs]
 */
router.get("/", listJobs);

/**
 * @swagger
 * /api/jobs/{id}:
 *   get:
 *     summary: Get job details
 *     tags: [Jobs]
 */
router.get("/:id", getJob);

/**
 * @swagger
 * /api/jobs/{jobId}/submit:
 *   post:
 *     summary: Submit job proof
 *     tags: [Jobs]
 *     security:
 *       - BearerAuth: []
 */
router.post("/:jobId/submit", authMiddleware, submitJob);

router.post("/:jobId/submissions/:workerId/approve", authMiddleware, approveSubmission);
router.post("/:jobId/submissions/:workerId/reject", authMiddleware, rejectSubmission);
router.post("/:jobId/complete", authMiddleware, completeJob);

export default router;
