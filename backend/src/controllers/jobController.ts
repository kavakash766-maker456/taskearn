// src/controllers/jobController.ts - Job management controller
import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import jobService from "../services/jobService";
import { createJobSchema, submitJobSchema } from "../utils/validators";
import { sendSuccess, sendError } from "../utils/response";
import { asyncHandler } from "../middleware/errorHandler";

export const createJob = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return sendError(res, 401, "User not authenticated");
  }

  const validatedData = createJobSchema.parse(req.body);
  const job = await jobService.createJob(req.userId, validatedData);

  sendSuccess(res, 201, "Job created successfully", job);
});

export const getJob = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const job = await jobService.getJobById(id);

  sendSuccess(res, 200, "Job retrieved", job);
});

export const listJobs = asyncHandler(async (req: AuthRequest, res: Response) => {
  const {
    category,
    status,
    minBudget,
    maxBudget,
    page = "1",
    limit = "20",
  } = req.query;

  const result = await jobService.listJobs(
    {
      category: category as string,
      status: status as string,
      minBudget: minBudget ? parseFloat(minBudget as string) : undefined,
      maxBudget: maxBudget ? parseFloat(maxBudget as string) : undefined,
    },
    parseInt(page as string),
    parseInt(limit as string)
  );

  sendSuccess(res, 200, "Jobs retrieved", result);
});

export const submitJob = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return sendError(res, 401, "User not authenticated");
  }

  const { jobId } = req.params;
  const validatedData = submitJobSchema.parse(req.body);

  const submission = await jobService.submitJobProof(req.userId, jobId, validatedData);

  sendSuccess(res, 201, "Job submitted successfully", submission);
});

export const approveSubmission = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    if (!req.userId) {
      return sendError(res, 401, "User not authenticated");
    }

    const { jobId, workerId } = req.params;
    const submission = await jobService.approveSubmission(jobId, workerId);

    sendSuccess(res, 200, "Submission approved", submission);
  }
);

export const rejectSubmission = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    if (!req.userId) {
      return sendError(res, 401, "User not authenticated");
    }

    const { jobId, workerId } = req.params;
    const { reason } = req.body;

    const submission = await jobService.rejectSubmission(jobId, workerId, reason);

    sendSuccess(res, 200, "Submission rejected", submission);
  }
);

export const completeJob = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return sendError(res, 401, "User not authenticated");
  }

  const { jobId } = req.params;
  const job = await jobService.completeJob(jobId, req.userId);

  sendSuccess(res, 200, "Job completed", job);
});
