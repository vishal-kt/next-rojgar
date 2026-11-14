
import express from "express";
import cors from "cors";

import adminRoutes from "./routes/admin.routes.js";
import jobsRoutes from "./routes/jobs.routes.js";
import admitCardsRoutes from "./routes/admit-cards.routes.js";
import resultsRoutes from "./routes/results.routes.js";
import answerKeyRoutes from "./routes/answer-keys.routes.js";
import publicAnswerKeysRoutes from "./routes/public-answer-keys.routes.js";

export const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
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

// Jobs management routes
app.use("/api/v1/admin/jobs", jobsRoutes);

// Admit Cards management routes
app.use("/api/v1/admin/admit-cards", admitCardsRoutes);

// Results management routes
app.use("/api/v1/admin/results", resultsRoutes);

// Answer Keys management routes
app.use("/api/v1/admin/answer-keys", answerKeyRoutes);

// Public Answer Keys routes
app.use("/api/v1/answer-keys", publicAnswerKeysRoutes);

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
    console.error(err.message);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  },
);
