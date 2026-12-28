import { Router } from "express";
import net from "net";
import rateLimit from "express-rate-limit";

import { models, newId } from "../db.js";
import { auth, requireRole } from "../middleware/auth.js";

// ============================================
// PUBLIC ROUTER
// ============================================

export const publicRouter = Router();

// ============================================
// GET: FETCH ALL DOCTORS
// ============================================

publicRouter.get("/doctors", async (_req, res) => {
  const doctors = await models.doctors.find().lean();

  res.json(doctors);
});

// ============================================
// GET: FETCH ALL DEPARTMENTS
// ============================================

publicRouter.get("/departments", async (_req, res) => {
  const departments = await models.departments.find().lean();

  res.json(departments);
});

// ============================================
// POST: SUBMIT CONTACT MESSAGE
// ============================================

publicRouter.post(
  "/messages",
  rateLimit({
    windowMs: 3600e3,
    limit: 10,
  }),
  async (req, res) => {
    const { name, email, message } = req.body;

    // Validate input fields
    const isValidString = (value, maxLength) => {
      return (
        typeof value === "string" &&
        value.trim() &&
        value.length <= maxLength
      );
    };

    if (
      !isValidString(name, 100) ||
      !isValidString(email, 150) ||
      !isValidString(message, 2000)
    ) {
      return res.status(400).json({
        error: "Invalid message",
      });
    }

    // Save contact message
    const newMessage = await models.messages.create({
      _id: newId("MSG"),
      name,
      email,
      message,
      date: new Date().toISOString(),
    });

    res.status(201).json(newMessage);
  }
);

// ============================================
// AUTHENTICATED ROUTER
// ============================================

const router = Router();

// Apply authentication to all routes
router.use(auth);

// ============================================
// GET: DASHBOARD STATISTICS
// ============================================

router.get(
  "/stats",
  requireRole("admin", "manager", "receptionist", "doctor"),
  async (_req, res) => {
    const M = models;

    // Fetch dashboard statistics in parallel
    const [
      patients,
      doctors,
      staff,
      appointments,
      beds,
      icuBeds,
      lowStock,
    ] = await Promise.all([
      M.patients.countDocuments(),

      M.doctors.countDocuments(),

      M.staff.countDocuments(),

      M.appointments.countDocuments(),

      M.beds.find().lean(),

      M.beds.find({
        type: "ICU",
      }).lean(),

      M.medicines.countDocuments({
        stock: {
          $lt: 20,
        },
      }),
    ]);

    // Fetch invoice records
    const invoices = await M.invoices.find().lean();

    // Calculate total paid revenue
    const revenue = invoices
      .filter((invoice) => invoice.status === "Paid")
      .reduce((total, invoice) => {
        return total + invoice.amount - (invoice.discount || 0);
      }, 0);

    // Calculate pending payments
    const pendingPayments = invoices
      .filter((invoice) => invoice.status !== "Paid")
      .reduce((total, invoice) => {
        return total + invoice.amount;
      }, 0);

    // Calculate available beds
    const bedsFree = beds.filter(
      (bed) => bed.status === "Available"
    ).length;

    // Calculate occupied beds
    const bedsOccupied = beds.filter(
      (bed) => bed.status === "Occupied"
    ).length;

    // Calculate ICU occupancy percentage
    const occupiedIcuBeds = icuBeds.filter(
      (bed) => bed.status === "Occupied"
    ).length;

    const icuOccupancy = Math.round(
      (occupiedIcuBeds / (icuBeds.length || 1)) * 100
    );

    res.json({
      patients,
      doctors,
      staff,
      appointments,
      revenue,
      pendingPayments,
      bedsFree,
      bedsOccupied,
      icuOccupancy,
      lowStock,
    });
  }
);

// ============================================
// POST: STAFF ATTENDANCE QR SCAN
// ============================================

router.post(
  "/attendance/scan",
  requireRole("admin", "manager"),
  async (req, res) => {
    // Extract staff ID from QR code
    const staffId = String(req.body.code || "")
      .replace("HMS-STAFF:", "")
      .trim();

    // Find staff member
    const staffMember = await models.staff
      .findById(staffId)
      .lean();

    if (!staffMember) {
      return res.status(404).json({
        error: "Unknown QR code",
      });
    }

    // Get current date and time
    const now = new Date();

    const currentTime = now.toTimeString().slice(0, 5);
    const currentDate = now.toISOString().slice(0, 10);

    // Check for an existing open attendance record
    const openAttendance = await models.attendance.findOne({
      staffId,
      date: currentDate,
      checkOut: "",
    });

    // ==========================================
    // STAFF CHECK-OUT
    // ==========================================

    if (openAttendance) {
      await models.attendance.updateOne(
        {
          _id: openAttendance._id,
        },
        {
          $set: {
            checkOut: currentTime,
          },
        }
      );

      return res.json({
        message: `${staffMember.name} checked out at ${currentTime}`,
      });
    }

    // ==========================================
    // STAFF CHECK-IN
    // ==========================================

    await models.attendance.create({
      _id: newId("AT"),
      staffId,
      date: currentDate,
      checkIn: currentTime,
      checkOut: "",
      status: currentTime > "09:15" ? "Late" : "Present",
    });

    res.json({
      message: `${staffMember.name} checked in at ${currentTime}`,
    });
  }
);

// ============================================
// SECURITY ROUTER
// ============================================

const securityRouter = Router();

// Only administrators can access security routes
securityRouter.use(requireRole("admin"));

// ============================================
// GET: FETCH BLOCKED IP ADDRESSES
// ============================================

securityRouter.get("/blocked", async (_req, res) => {
  const blockedIps = await models.blockedIps
    .find()
    .sort({
      createdAt: -1,
    })
    .lean();

  res.json(blockedIps);
});

// ============================================
// GET: FETCH RECENT LOGIN ATTEMPTS
// ============================================

securityRouter.get("/attempts", async (_req, res) => {
  const loginAttempts = await models.loginAttempts
    .find()
    .sort({
      attemptedAt: -1,
    })
    .limit(200)
    .lean();

  res.json(loginAttempts);
});

// ============================================
// POST: BLOCK IP ADDRESS
// ============================================

securityRouter.post("/block", async (req, res) => {
  const {
    ip,
    reason = "Manual block",
    hours = 0,
  } = req.body;

  // Validate IP address
  if (!net.isIP(String(ip))) {
    return res.status(400).json({
      error: "Invalid IP address",
    });
  }

  // Calculate block expiration time
  const blockedUntil = hours
    ? new Date(Date.now() + Number(hours) * 3600e3)
    : null;

  // Create blocked IP record
  const blockedIp = await models.blockedIps.create({
    _id: newId("BI"),
    ip,
    reason: String(reason).slice(0, 200),
    blockedUntil,
    whitelisted: false,
  });

  res.status(201).json(blockedIp);
});

// ============================================
// POST: WHITELIST IP ADDRESS
// ============================================

securityRouter.post("/whitelist", async (req, res) => {
  const { ip } = req.body;

  // Validate IP address
  if (!net.isIP(String(ip))) {
    return res.status(400).json({
      error: "Invalid IP address",
    });
  }

  // Create whitelist record
  const whitelistedIp = await models.blockedIps.create({
    _id: newId("BI"),
    ip,
    reason: "Whitelisted",
    blockedUntil: null,
    whitelisted: true,
  });

  res.status(201).json(whitelistedIp);
});

// ============================================
// DELETE: REMOVE BLOCKED IP RECORD
// ============================================

securityRouter.delete("/block/:id", async (req, res) => {
  await models.blockedIps.deleteOne({
    _id: String(req.params.id),
  });

  res.json({
    ok: true,
  });
});

// ============================================
// REGISTER SECURITY ROUTES
// ============================================

router.use("/security", securityRouter);

// ============================================
// EXPORT ROUTER
// ============================================

export default router;