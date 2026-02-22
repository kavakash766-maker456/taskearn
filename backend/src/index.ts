// src/index.ts - Main backend application file
import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import config from "./config/env";
import prisma from "./config/database";
import redis from "./config/redis";

// Routes
import authRoutes from "./routes/auth";
import jobRoutes from "./routes/jobs";
import walletRoutes from "./routes/wallet";
import userRoutes from "./routes/users";
import adminRoutes from "./routes/admin";

// Middleware
import { errorHandler, asyncHandler } from "./middleware/errorHandler";
import { apiLimiter } from "./middleware/rateLimiter";

const app: Application = express();

// ============= SECURITY MIDDLEWARE =============
app.use(helmet());
app.use(cors({
  origin: config.corsOrigin.split(","),
  credentials: true,
}));

// ============= BODY PARSER MIDDLEWARE =============
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// ============= LOGGING MIDDLEWARE =============
app.use(morgan("combined"));

// ============= RATE LIMITING =============
app.use("/api/", apiLimiter);

// ============= HEALTH CHECK =============
app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "TaskEarn Pro API is running",
    timestamp: new Date().toISOString(),
  });
});

// ============= API ROUTES =============
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/wallet", walletRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);

// ============= 404 HANDLER =============
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// ============= ERROR HANDLER =============
app.use(errorHandler);

// ============= START SERVER =============
const PORT = config.port || 5000;

const startServer = async () => {
  try {
    // Test database connection
    await prisma.$queryRaw`SELECT 1`;
    console.log("✅ Database connected");

    // Test Redis connection
    await redis.ping();
    console.log("✅ Redis connected");

    app.listen(PORT, () => {
      console.log(`✅ TaskEarn Pro Backend running on port ${PORT}`);
      console.log(`📍 API URL: ${config.apiUrl}`);
      console.log(`🔐 Environment: ${config.nodeEnv}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

// ============= GRACEFUL SHUTDOWN =============
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully");
  await prisma.$disconnect();
  redis.disconnect();
  process.exit(0);
});

process.on("SIGINT", async () => {
  console.log("SIGINT received, shutting down gracefully");
  await prisma.$disconnect();
  redis.disconnect();
  process.exit(0);
});

export default app;
