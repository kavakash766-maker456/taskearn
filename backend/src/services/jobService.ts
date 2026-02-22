// src/services/jobService.ts - Job management service
import prisma from "../config/database";
import redis from "../config/redis";
import {
  NotFoundError,
  ValidationError,
  ForbiddenError,
} from "../utils/errors";
import { CreateJobInput, SubmitJobInput } from "../utils/validators";
import config from "../config/env";

export class JobService {
  async createJob(employerId: string, data: CreateJobInput) {
    // Check employer wallet balance
    const user = await prisma.user.findUnique({
      where: { id: employerId },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    const totalBudget =
      data.budgetPerWorker * data.workersRequired;

    if (user.walletBalance < totalBudget) {
      throw new ValidationError("Insufficient wallet balance");
    }

    // Create job
    const job = await prisma.job.create({
      data: {
        title: data.title,
        description: data.description,
        instructions: data.instructions,
        category: data.category,
        skillTags: data.skillTags,
        budgetPerWorker: data.budgetPerWorker,
        totalBudget: totalBudget,
        workersRequired: data.workersRequired,
        deadline: new Date(data.deadline),
        proofType: data.proofType,
        locationRestriction: data.locationRestriction || [],
        minWorkerRating: data.minWorkerRating || 4,
        employerId,
        status: "PENDING_REVIEW",
        escrowAmount: totalBudget,
      },
    });

    // Deduct from employer wallet (escrow)
    await prisma.user.update({
      where: { id: employerId },
      data: {
        walletBalance: {
          decrement: totalBudget,
        },
      },
    });

    // Log transaction
    await prisma.transaction.create({
      data: {
        userId: employerId,
        amount: totalBudget,
        type: "JOB_PAYMENT",
        description: `Job created: ${data.title}`,
        balanceBefore: user.walletBalance,
        balanceAfter: user.walletBalance - totalBudget,
        status: "completed",
      },
    });

    return job;
  }

  async getJobById(jobId: string) {
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        employer: {
          select: {
            id: true,
            username: true,
            avatar: true,
            rating: true,
          },
        },
        submissions: {
          select: {
            id: true,
            workerId: true,
            submittedAt: true,
            status: true,
          },
        },
      },
    });

    if (!job) {
      throw new NotFoundError("Job not found");
    }

    return job;
  }

  async listJobs(
    filters?: {
      category?: string;
      status?: string;
      skills?: string[];
      minBudget?: number;
      maxBudget?: number;
    },
    page = 1,
    limit = 20
  ) {
    const skip = (page - 1) * limit;

    const where: any = {
      status: "ACTIVE",
    };

    if (filters?.category) {
      where.category = filters.category;
    }

    if (filters?.minBudget) {
      where.budgetPerWorker = { gte: filters.minBudget };
    }

    if (filters?.maxBudget) {
      where.budgetPerWorker = { ...where.budgetPerWorker, lte: filters.maxBudget };
    }

    const jobs = await prisma.job.findMany({
      where,
      skip,
      take: limit,
      include: {
        employer: {
          select: {
            id: true,
            username: true,
            avatar: true,
            rating: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const total = await prisma.job.count({ where });

    return {
      jobs,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        current: page,
      },
    };
  }

  async submitJobProof(jobId: string, workerId: string, data: SubmitJobInput) {
    const job = await prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      throw new NotFoundError("Job not found");
    }

    // Check if already submitted
    const existingSubmission = await prisma.jobSubmission.findUnique({
      where: {
        jobId_workerId: {
          jobId,
          workerId,
        },
      },
    });

    if (existingSubmission) {
      throw new ValidationError("You have already submitted for this job");
    }

    // Check max workers
    const submissionsCount = await prisma.jobSubmission.count({
      where: { jobId, status: "APPROVED" },
    });

    if (job.maxWorkersAccepted && submissionsCount >= job.maxWorkersAccepted) {
      throw new ValidationError("Job is full, no more submissions accepted");
    }

    // Create submission
    const submission = await prisma.jobSubmission.create({
      data: {
        jobId,
        workerId,
        submissionText: data.submissionText,
        submissionImages: data.submissionImages || [],
        submissionLink: data.submissionLink,
        status: job.autoApprove ? "APPROVED" : "PENDING",
      },
    });

    // If auto-approved, credit worker
    if (job.autoApprove) {
      await this.approveSubmission(jobId, workerId);
    }

    return submission;
  }

  async approveSubmission(jobId: string, workerId: string) {
    const submission = await prisma.jobSubmission.findUnique({
      where: {
        jobId_workerId: {
          jobId,
          workerId,
        },
      },
    });

    if (!submission) {
      throw new NotFoundError("Submission not found");
    }

    const job = await prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      throw new NotFoundError("Job not found");
    }

    // Update submission status
    await prisma.jobSubmission.update({
      where: { id: submission.id },
      data: { status: "APPROVED" },
    });

    // Credit worker
    const worker = await prisma.user.findUnique({
      where: { id: workerId },
    });

    if (!worker) {
      throw new NotFoundError("Worker not found");
    }

    await prisma.user.update({
      where: { id: workerId },
      data: {
        walletBalance: {
          increment: job.budgetPerWorker,
        },
        totalEarnings: {
          increment: job.budgetPerWorker,
        },
      },
    });

    // Record transaction
    await prisma.transaction.create({
      data: {
        userId: workerId,
        amount: job.budgetPerWorker,
        type: "JOB_PAYMENT",
        description: `Payment for: ${job.title}`,
        balanceBefore: worker.walletBalance,
        balanceAfter: worker.walletBalance + job.budgetPerWorker,
        status: "completed",
      },
    });

    return submission;
  }

  async rejectSubmission(jobId: string, workerId: string, reason: string) {
    const submission = await prisma.jobSubmission.findUnique({
      where: {
        jobId_workerId: {
          jobId,
          workerId,
        },
      },
    });

    if (!submission) {
      throw new NotFoundError("Submission not found");
    }

    await prisma.jobSubmission.update({
      where: { id: submission.id },
      data: {
        status: "REJECTED",
        reviewNotes: reason,
      },
    });

    return submission;
  }

  async completeJob(jobId: string, employerId: string) {
    const job = await prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      throw new NotFoundError("Job not found");
    }

    if (job.employerId !== employerId) {
      throw new ForbiddenError("Only job employer can complete");
    }

    // Get approved submissions count
    const approvedCount = await prisma.jobSubmission.count({
      where: { jobId, status: "APPROVED" },
    });

    // Calculate remaining budget
    const paidAmount = approvedCount * job.budgetPerWorker;
    const remaining = job.escrowAmount - paidAmount;

    // Refund remaining to employer
    if (remaining > 0) {
      await prisma.user.update({
        where: { id: employerId },
        data: {
          walletBalance: {
            increment: remaining,
          },
        },
      });

      // Record refund transaction
      await prisma.transaction.create({
        data: {
          userId: employerId,
          amount: remaining,
          type: "REFUND",
          description: `Job refund: ${job.title}`,
          status: "completed",
        },
      });
    }

    // Mark job as completed
    await prisma.job.update({
      where: { id: jobId },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
      },
    });

    return job;
  }
}

export default new JobService();
