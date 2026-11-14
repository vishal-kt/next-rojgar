import "dotenv/config";
import express from "express";
import cors from "cors";

import adminRoutes from "./routes/admin.routes.js";
import jobsRoutes from "./routes/jobs.routes.js";
import admitCardsRoutes from "./routes/admit-cards.routes.js";
import resultsRoutes from "./routes/results.routes.js";
import answerKeyRoutes from "./routes/answer-keys.routes.js";

import publicAnswerKeysRoutes from "./routes/public-answer-keys.routes.js";
import publicJobsRoutes from "./routes/public-jobs.routes.js";
import publicAdmitCardsRoutes from "./routes/public-admit-cards.routes.js";
import publicResultsRoutes from "./routes/public-results.routes.js";
import publicAdmissionsRoutes from "./routes/public-admissions.routes.js";
import publicUpdatesRoutes from "./routes/public-updates.routes.js";

export const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  process.env.FRONTEND_URL,
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or same-origin)
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes(origin) ||
        origin.startsWith("http://localhost:") ||
        origin.startsWith("http://127.0.0.1:")
      ) {
        return callback(null, true);
      }
      return callback(null, true); // Fallback to allow origin for flexible deployment
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json());

// Health check
app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "NextRojgar backend is running!",
    timestamp: new Date().toISOString(),
  });
});

// Admin API routes
app.use("/api/v1/admin", adminRoutes);

// Admin Management routes
app.use("/api/v1/admin/jobs", jobsRoutes);
app.use("/api/v1/admin/admit-cards", admitCardsRoutes);
app.use("/api/v1/admin/results", resultsRoutes);
app.use("/api/v1/admin/answer-keys", answerKeyRoutes);

// Public API routes
app.use("/api/v1/jobs", publicJobsRoutes);
app.use("/api/v1/admit-cards", publicAdmitCardsRoutes);
app.use("/api/v1/results", publicResultsRoutes);
app.use("/api/v1/answer-keys", publicAnswerKeysRoutes);
app.use("/api/v1/admissions", publicAdmissionsRoutes);
app.use("/api/v1/updates", publicUpdatesRoutes);

// Handle unknown routes
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Centralized error handler
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error("Centralized error handler:", err.message);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  },
);
