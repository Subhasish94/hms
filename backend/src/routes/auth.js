import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { models, newId } from "../db.js";
import { auth } from "../middleware/auth.js";

const router = Router();

// ============================================
// CONFIGURATION
// ============================================

// Dummy password hash to reduce user enumeration
const DUMMY_PASSWORD_HASH = bcrypt.hashSync("dummy-password", 10);

// Login lock durations (in seconds)
const LOCK_DURATIONS = {
  1: 60,    // 1 minute
  2: 300,   // 5 minutes
  3: 900,   // 15 minutes
};

// ============================================
// HELPER: LOGIN LOCK CALCULATION
// ============================================

// Lock after every 5 failed attempts.
// 20 or more failures result in a 1-hour lock.
const getLockDuration = (attemptCount) => {
  return attemptCount % 5 === 0
    ? LOCK_DURATIONS[attemptCount / 5] || 3600
    : 0;
};

// ============================================
// POST: USER LOGIN
// ============================================

router.post("/login", async (req, res) => {
  const email = String(req.body.email || "")
    .toLowerCase()
    .trim();

  const password = String(req.body.password || "");

  const ip = req.ip;
  const now = new Date();

  // Validate required fields
  if (!email || !password) {
    return res.status(400).json({
      error: "Email and password are required",
    });
  }

  // Check whether the IP address is whitelisted
  const whitelist = await models.blockedIps
    .findOne({
      ip,
      whitelisted: true,
    })
    .lean();

  // ==========================================
  // CHECK IP BLOCK STATUS
  // ==========================================

  if (!whitelist) {
    const blockedIp = await models.blockedIps
      .findOne({
        ip,
        whitelisted: {
          $ne: true,
        },
        $or: [
          {
            blockedUntil: null,
          },
          {
            blockedUntil: {
              $gt: now,
            },
          },
        ],
      })
      .lean();

    if (blockedIp) {
      return res.status(403).json({
        error: "Access temporarily blocked.",
        until: blockedIp.blockedUntil,
      });
    }

    // Fetch recent failed login attempts
    const failedAttempts = await models.loginAttempts
      .find({
        email,
        ip,
        success: false,
        attemptedAt: {
          $gt: new Date(Date.now() - 3600e3),
        },
      })
      .sort({
        attemptedAt: -1,
      })
      .lean();

    // Calculate login lock duration
    const lockDuration = getLockDuration(failedAttempts.length);

    const lockUntil =
      lockDuration &&
      new Date(failedAttempts[0].attemptedAt).getTime() +
      lockDuration * 1000;

    if (lockUntil > Date.now()) {
      return res.status(429).json({
        error: "Too many failed attempts.",
        until: lockUntil,
      });
    }
  }

  // ==========================================
  // VERIFY USER CREDENTIALS
  // ==========================================

  const existingUser = await models.users
    .findOne({
      email,
    })
    .lean();

  // Compare password even when user does not exist
  const passwordValid = await bcrypt.compare(
    password,
    existingUser?.passwordHash || DUMMY_PASSWORD_HASH
  );

  if (
    !existingUser ||
    !passwordValid ||
    existingUser.isActive === false
  ) {
    // Record failed login attempt
    await models.loginAttempts.create({
      _id: newId("LA"),
      email,
      ip,
      success: false,
      attemptedAt: now,
    });

    // Count failed attempts within the last hour
    const attemptCount = await models.loginAttempts.countDocuments({
      email,
      ip,
      success: false,
      attemptedAt: {
        $gt: new Date(Date.now() - 3600e3),
      },
    });

    const lockDuration = getLockDuration(attemptCount);

    // Prepare error response
    const response = {
      error: "Invalid credentials",
      attemptsLeft: 5 - (attemptCount % 5),
    };

    if (lockDuration) {
      response.until = Date.now() + lockDuration * 1000;
    }

    // Block IP after 20 or more failed attempts
    if (attemptCount >= 20 && !whitelist) {
      await models.blockedIps.create({
        _id: newId("BI"),
        ip,
        reason: "Repeated failed logins",
        blockedUntil: new Date(Date.now() + 3600e3),
        whitelisted: false,
      });
    }

    return res
      .status(lockDuration ? 429 : 401)
      .json(response);
  }

  // ==========================================
  // LOGIN SUCCESSFUL
  // ==========================================

  // Clear previous failed login attempts
  await models.loginAttempts.deleteMany({
    email,
    ip,
    success: false,
  });

  // Prepare user information
  const user = {
    id: existingUser._id,
    name: existingUser.name,
    email: existingUser.email,
    role: existingUser.role,
    doctorId: existingUser.doctorId,
    patientId: existingUser.patientId,
  };

  // Generate JWT authentication token
  const token = jwt.sign(
    user,
    process.env.JWT_SECRET,
    {
      expiresIn: "8h",
    }
  );

  res.json({
    token,
    user,
  });
});

// ============================================
// GET: CURRENT LOGGED-IN USER
// ============================================

router.get("/me", auth, (req, res) => {
  res.json(req.user);
});

// ============================================
// POST: CHANGE PASSWORD
// ============================================

router.post("/change-password", auth, async (req, res) => {
  const { current, next } = req.body;

  // Validate new password
  if (typeof next !== "string" || next.length < 8) {
    return res.status(400).json({
      error: "New password must be at least 8 characters",
    });
  }

  // Find authenticated user
  const existingUser = await models.users.findById(req.user.id);

  if (
    !existingUser ||
    !(await bcrypt.compare(
      String(current || ""),
      existingUser.passwordHash
    ))
  ) {
    return res.status(400).json({
      error: "Current password is incorrect",
    });
  }

  // Hash and update new password
  const passwordHash = bcrypt.hashSync(next, 10);

  await models.users.updateOne(
    {
      _id: existingUser._id,
    },
    {
      $set: {
        passwordHash,
      },
    }
  );

  res.json({
    ok: true,
  });
});

// ============================================
// EXPORT ROUTER
// ============================================

export default router;