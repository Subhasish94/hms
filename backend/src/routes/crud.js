import { Router } from "express";

import { RESOURCES, norm } from "../config/resources.js";
import { models, newId } from "../db.js";
import { auth } from "../middleware/auth.js";

const router = Router();

// Apply authentication to all routes
router.use(auth);

// ============================================
// MIDDLEWARE: RESOURCE PERMISSION GUARD
// ============================================

const guard = (requiredPermission) => (req, res, next) => {
  const resourceConfig = RESOURCES[req.params.resource];

  if (!resourceConfig) {
    return res.status(404).json({
      error: "Unknown resource",
    });
  }

  const userRole = norm(req.user.role);
  const permissions = resourceConfig.roles[userRole];

  if (
    permissions === undefined ||
    (requiredPermission && !permissions.includes(requiredPermission))
  ) {
    return res.status(403).json({
      error: "Forbidden",
    });
  }

  req.cfg = resourceConfig;
  req.model = models[req.params.resource];

  next();
};

// ============================================
// HELPER: RESOURCE ACCESS SCOPE
// ============================================

const getScope = (req) => {
  const query = {};

  if (req.user.patientId && req.cfg.owner) {
    query[req.cfg.owner] = req.user.patientId;
  }

  if (req.user.doctorId && req.cfg.doctorField) {
    query[req.cfg.doctorField] = req.user.doctorId;
  }

  return query;
};

// ============================================
// HELPER: CLEAN REQUEST BODY
// ============================================

const cleanBody = (body) => {
  const blockedFields = [
    "_id",
    "id",
    "createdAt",
    "updatedAt",
  ];

  return Object.fromEntries(
    Object.entries(body || {}).filter(([key]) => {
      return (
        !key.startsWith("$") &&
        !key.includes(".") &&
        !blockedFields.includes(key)
      );
    })
  );
};

// ============================================
// HELPER: CALCULATE PAYROLL NET SALARY
// ============================================

const calculateNetSalary = (payroll) => {
  const earnings = [
    "basic",
    "allowances",
    "bonus",
    "overtime",
  ];

  const totalEarnings = earnings.reduce((total, field) => {
    return total + Number(payroll[field] || 0);
  }, 0);

  const deductions = Number(payroll.deductions || 0);

  return {
    net: totalEarnings - deductions,
  };
};

// ============================================
// HELPER: AUDIT LOG
// ============================================

const createAuditLog = (req, action, recordId) => {
  return models.auditLogs
    .create({
      _id: newId("AL"),
      userId: req.user.id,
      action,
      collection: req.params.resource,
      recordId,
      timestamp: new Date(),
    })
    .catch(() => { });
};

// ============================================
// GET: FETCH ALL RECORDS
// ============================================

router.get("/:resource", guard(), async (req, res) => {
  const query = getScope(req);

  const records = await req.model
    .find(query)
    .lean();

  res.json(records);
});

// ============================================
// GET: FETCH SINGLE RECORD
// ============================================

router.get("/:resource/:id", guard(), async (req, res) => {
  const query = {
    _id: String(req.params.id),
    ...getScope(req),
  };

  const record = await req.model
    .findOne(query)
    .lean();

  if (!record) {
    return res.status(404).json({
      error: "Not found",
    });
  }

  res.json(record);
});

// ============================================
// POST: CREATE NEW RECORD
// ============================================

router.post("/:resource", guard("c"), async (req, res) => {
  let body = cleanBody(req.body);

  // Automatically assign the logged-in patient
  if (req.user.patientId && req.cfg.owner === "patientId") {
    body.patientId = req.user.patientId;

    // Patient-created appointments require approval
    if (req.params.resource === "appointments") {
      body.status = "Pending";
    }
  }

  // Calculate payroll net salary
  if (req.params.resource === "payroll") {
    body = {
      ...body,
      ...calculateNetSalary(body),
    };
  }

  // Create database record
  const record = await req.model.create({
    _id: newId(req.cfg.prefix),
    ...body,
  });

  // Update medicine stock after pharmacy sale
  if (req.params.resource === "pharmacySales") {
    for (const item of body.items || []) {
      const quantity = Number(item.qty);

      if (quantity > 0) {
        await models.medicines.updateOne(
          {
            _id: String(item.medicineId),
          },
          {
            $inc: {
              stock: -quantity,
            },
          }
        );
      }
    }
  }

  // Create audit log
  createAuditLog(req, "create", record._id);

  res.status(201).json(record);
});

// ============================================
// PUT: UPDATE EXISTING RECORD
// ============================================

router.put("/:resource/:id", guard("u"), async (req, res) => {
  const query = {
    _id: String(req.params.id),
    ...getScope(req),
  };

  // Check whether the record exists
  const existingRecord = await req.model
    .findOne(query)
    .lean();

  if (!existingRecord) {
    return res.status(404).json({
      error: "Not found",
    });
  }

  let body = cleanBody(req.body);

  // Recalculate payroll net salary
  if (req.params.resource === "payroll") {
    body = {
      ...body,
      ...calculateNetSalary({
        ...existingRecord,
        ...body,
      }),
    };
  }

  // Update database record
  const updatedRecord = await req.model
    .findOneAndUpdate(
      query,
      {
        $set: body,
      },
      {
        new: true,
      }
    )
    .lean();

  // Create audit log
  createAuditLog(req, "update", updatedRecord._id);

  res.json(updatedRecord);
});

// ============================================
// DELETE: REMOVE EXISTING RECORD
// ============================================

router.delete("/:resource/:id", guard("d"), async (req, res) => {
  const query = {
    _id: String(req.params.id),
    ...getScope(req),
  };

  const result = await req.model.deleteOne(query);

  if (!result.deletedCount) {
    return res.status(404).json({
      error: "Not found",
    });
  }

  // Create audit log
  createAuditLog(req, "delete", req.params.id);

  res.json({
    ok: true,
  });
});

// ============================================
// EXPORT ROUTER
// ============================================

export default router;