import "dotenv/config";

import fs from "fs";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { models, connect } from "./db.js";

// ============================================
// CONFIGURATION
// ============================================

// Fields that should be converted into Date objects
const DATE_FIELDS = [
  "attemptedAt",
  "blockedUntil",
  "timestamp",
  "recordedAt",
];

// ============================================
// CONFIRMATION CHECK
// ============================================

// Require explicit confirmation before clearing collections
if (!process.argv.includes("--yes")) {
  console.log(
    "This clears and reloads all collections. Run: npm run seed -- --yes"
  );

  process.exit(0);
}

// ============================================
// DATABASE CONNECTION
// ============================================

const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb://127.0.0.1:27017/hospital_db";

await connect(MONGO_URI);

// ============================================
// LOAD SEED DATA
// ============================================

const dataFile = new URL(
  "../data/hms-database-full.json",
  import.meta.url
);

const seedData = JSON.parse(
  fs.readFileSync(dataFile, "utf8")
);

// ============================================
// SEED DATABASE COLLECTIONS
// ============================================

for (const [collectionName, rows] of Object.entries(seedData)) {
  const Model = models[collectionName];

  // Skip unknown collections and empty datasets
  if (!Model || !rows.length) {
    continue;
  }

  // ==========================================
  // PREPARE DOCUMENTS
  // ==========================================

  const documents = rows.map((row) => {
    const {
      id,
      password,
      ...record
    } = row;

    // Convert configured date fields into Date objects
    for (const field of DATE_FIELDS) {
      if (record[field]) {
        record[field] = new Date(record[field]);
      }
    }

    // Hash passwords before storing them
    const passwordData = password
      ? {
        passwordHash: bcrypt.hashSync(password, 10),
      }
      : {};

    return {
      _id: id,
      ...record,
      ...passwordData,
    };
  });

  // ==========================================
  // CLEAR EXISTING COLLECTION DATA
  // ==========================================

  await Model.deleteMany({});

  // ==========================================
  // INSERT NEW DOCUMENTS
  // ==========================================

  await Model.insertMany(documents);

  console.log(
    `${collectionName}: ${documents.length} records inserted`
  );
}

// ============================================
// DISCONNECT DATABASE
// ============================================

await mongoose.disconnect();

console.log("Database seeding completed successfully.");