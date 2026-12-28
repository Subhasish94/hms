// ============================================
// RESOURCE PERMISSION CONFIGURATION
// ============================================

// Permission codes:
// c = Create
// u = Update
// d = Delete
// "" = View only
// Missing role = No access

// Normalize user roles
// superadmin receives admin permissions
export const norm = (role) => {
  return role === "superadmin" ? "admin" : role;
};

// ============================================
// RESOURCE DEFINITIONS
// ============================================

export const RESOURCES = {
  // ==========================================
  // PATIENT MANAGEMENT
  // ==========================================

  patients: {
    prefix: "P",
    owner: "_id",

    roles: {
      admin: "cud",
      doctor: "",
      receptionist: "cu",
      manager: "",
      patient: "",
    },
  },

  doctors: {
    prefix: "D",

    roles: {
      admin: "cud",
      doctor: "",
      receptionist: "",
      manager: "",
      patient: "",
    },
  },

  appointments: {
    prefix: "A",
    owner: "patientId",
    doctorField: "doctorId",

    roles: {
      admin: "cud",
      doctor: "u",
      receptionist: "cud",
      patient: "c",
    },
  },

  prescriptions: {
    prefix: "RX",
    owner: "patientId",
    doctorField: "doctorId",

    roles: {
      admin: "cud",
      doctor: "cud",
      patient: "",
    },
  },

  // ==========================================
  // PHARMACY MANAGEMENT
  // ==========================================

  medicines: {
    prefix: "M",

    roles: {
      admin: "cud",
      manager: "cud",
    },
  },

  pharmacySales: {
    prefix: "PS",
    owner: "patientId",

    roles: {
      admin: "cud",
      receptionist: "c",
      manager: "",
      patient: "",
    },
  },

  suppliers: {
    prefix: "SUP",

    roles: {
      admin: "cud",
      manager: "cud",
    },
  },

  // ==========================================
  // BILLING AND INVOICES
  // ==========================================

  invoices: {
    prefix: "INV",
    owner: "patientId",

    roles: {
      admin: "cud",
      receptionist: "cu",
      manager: "",
      patient: "",
    },
  },

  invoiceItems: {
    prefix: "II",

    roles: {
      admin: "cud",
      receptionist: "cu",
    },
  },

  // ==========================================
  // HOSPITAL FACILITIES
  // ==========================================

  beds: {
    prefix: "BED",

    roles: {
      admin: "cud",
      doctor: "",
      receptionist: "u",
      manager: "",
    },
  },

  departments: {
    prefix: "DP",

    roles: {
      admin: "cud",
      manager: "cud",
      doctor: "",
      receptionist: "",
      patient: "",
    },
  },

  icuVitals: {
    prefix: "IV",

    roles: {
      admin: "",
      doctor: "",
      manager: "",
    },
  },

  // ==========================================
  // STAFF MANAGEMENT
  // ==========================================

  staff: {
    prefix: "S",

    roles: {
      admin: "cud",
      manager: "cud",
    },
  },

  attendance: {
    prefix: "AT",

    roles: {
      admin: "cu",
      manager: "cu",
    },
  },

  shifts: {
    prefix: "SH",

    roles: {
      admin: "cud",
      manager: "cud",
    },
  },

  leaves: {
    prefix: "LV",

    roles: {
      admin: "cud",
      manager: "cud",
    },
  },

  payroll: {
    prefix: "PY",

    roles: {
      admin: "cud",
      manager: "",
    },
  },

  salaryStructures: {
    prefix: "SS",

    roles: {
      admin: "cud",
    },
  },

  // ==========================================
  // DOCTOR MANAGEMENT
  // ==========================================

  doctorSchedules: {
    prefix: "DS",

    roles: {
      admin: "cud",
      doctor: "",
      receptionist: "",
    },
  },

  // ==========================================
  // LABORATORY MANAGEMENT
  // ==========================================

  labReports: {
    prefix: "LR",
    owner: "patientId",
    doctorField: "doctorId",

    roles: {
      admin: "cud",
      doctor: "cud",
      patient: "",
    },
  },

  // ==========================================
  // NOTIFICATIONS
  // ==========================================

  notifications: {
    prefix: "N",

    roles: {
      admin: "cd",
      doctor: "",
      receptionist: "",
      manager: "",
    },
  },

  // ==========================================
  // SECURITY AND AUDIT MANAGEMENT
  // ==========================================

  auditLogs: {
    prefix: "AL",

    roles: {
      admin: "",
    },
  },

  loginAttempts: {
    prefix: "LA",

    roles: {
      admin: "",
    },
  },

  blockedIps: {
    prefix: "BI",

    roles: {
      admin: "",
    },
  },
};