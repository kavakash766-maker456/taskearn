// src/routes/wallet.ts - Wallet and payment routes
import { Router } from "express";
import {
  getBalance,
  depositFunds,
  requestWithdrawal,
  getTransactionHistory,
} from "../controllers/walletController";
import { authMiddleware } from "../middleware/auth";

const router = Router();

/**
 * @swagger
 * /api/wallet/balance:
 *   get:
 *     summary: Get wallet balance
 *     tags: [Wallet]
 *     security:
 *       - BearerAuth: []
 */
router.get("/balance", authMiddleware, getBalance);

/**
 * @swagger
 * /api/wallet/deposit:
 *   post:
 *     summary: Deposit funds
 *     tags: [Wallet]
 *     security:
 *       - BearerAuth: []
 */
router.post("/deposit", authMiddleware, depositFunds);

/**
 * @swagger
 * /api/wallet/withdraw:
 *   post:
 *     summary: Request withdrawal
 *     tags: [Wallet]
 *     security:
 *       - BearerAuth: []
 */
router.post("/withdraw", authMiddleware, requestWithdrawal);

/**
 * @swagger
 * /api/wallet/transactions:
 *   get:
 *     summary: Get transaction history
 *     tags: [Wallet]
 *     security:
 *       - BearerAuth: []
 */
router.get("/transactions", authMiddleware, getTransactionHistory);

export default router;
