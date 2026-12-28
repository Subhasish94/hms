import "dotenv/config";

import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";

import { connect } from "./db.js";

import authRoutes from "./routes/auth.js";
import extra, { publicRouter } from "./routes/extra.js";
import crud from "./routes/crud.js";

// ============================================
// ENVIRONMENT CONFIGURATION
// ============================================

const JWT_SECRET = process.env.JWT_SECRET;

const PORT = process.env.PORT || 5000;

const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb://127.0.0.1:27017/hospital_db";

const TRUST_PROXY = Number(process.env.TRUST_PROXY || 0);

const CLIENT_URL = (
  process.env.CLIENT_URL || "http://localhost:5173"
).split(",");

// ============================================
// VALIDATE ENVIRONMENT VARIABLES
// ============================================

if (!JWT_SECRET || JWT_SECRET.length < 16) {
  console.error("Set a long JWT_SECRET in .env");
  process.exit(1);
}

// ============================================
// INITIALIZE EXPRESS APPLICATION
// ============================================

const app = express();

// Configure trusted proxy
app.set("trust proxy", TRUST_PROXY);

// ============================================
// SECURITY MIDDLEWARE
// ============================================

// Set secure HTTP headers
app.use(helmet());

// Configure CORS
app.use(
  cors({
    origin: CLIENT_URL,
  })
);

// Parse incoming JSON requests
app.use(
  express.json({
    limit: "100kb",
  })
);

// ============================================
// GLOBAL RATE LIMITING
// ============================================

app.use(
  rateLimit({
    windowMs: 15 * 60e3,
    limit: 600,
  })
);

// ============================================
// LOGIN RATE LIMITING
// ============================================

app.use(
  "/api/auth/login",
  rateLimit({
    windowMs: 15 * 60e3,
    limit: 40,
    message: {
      error: "Too many requests. Try again later.",
    },
  })
);

// ============================================
// HEALTH CHECK ROUTE
// ============================================

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
  });
});

// ============================================
// API ROUTE REGISTRATION
// ============================================

// Authentication routes
app.use("/api/auth", authRoutes);

// Public routes
app.use("/api/public", publicRouter);

// Additional routes:
// - Dashboard statistics
// - Attendance scanning
// - Security management
app.use("/api", extra);

// Generic CRUD routes:
// - Resource-based operations
// - Role-based permission checks
app.use("/api", crud);

// ============================================
// 404 NOT FOUND HANDLER
// ============================================

app.use((_req, res) => {
  res.status(404).json({
    error: "Not found",
  });
});

// ============================================
// GLOBAL ERROR HANDLER
// ============================================

app.use((error, _req, res, _next) => {
  console.error(error);

  res.status(500).json({
    error: "Server error",
  });
});

// ============================================
// START SERVER
// ============================================

const startServer = async () => {
  try {
    // Connect to MongoDB before starting the server
    await connect(MONGO_URI);

    // Start Express server
    app.listen(PORT, () => {
      console.log(`HMS API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start HMS API:", error);

    process.exit(1);
  }
};

// Initialize application
startServer();