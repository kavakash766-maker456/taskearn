// src/types/index.ts - TypeScript type definitions
export interface Job {
  id: string;
  title: string;
  description: string;
  category: string;
  budgetPerWorker: number;
  workersRequired: number;
  deadline: string;
  status: string;
  employer: {
    id: string;
    username: string;
    avatar?: string;
    rating: number;
  };
  submissionsCount: number;
}

export interface User {
  id: string;
  email: string;
  username: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  role: string;
  rating: number;
  walletBalance: number;
  totalEarnings: number;
  totalJobs: number;
  completedJobs: number;
}

export interface Transaction {
  id: string;
  amount: number;
  type: string;
  description: string;
  createdAt: string;
  status: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}
