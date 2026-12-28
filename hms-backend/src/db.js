import mongoose from "mongoose";

import { RESOURCES } from "./config/resources.js";

// ============================================
// DATABASE MODELS
// ============================================

export const models = {};

// Register Mongoose models dynamically
const collectionNames = [
  ...Object.keys(RESOURCES),
  "users",
  "messages",
];

for (const collectionName of collectionNames) {
  const schema = new mongoose.Schema(
    {
      _id: String,
    },
    {
      strict: false,
      timestamps: true,
      versionKey: false,
    }
  );

  models[collectionName] = mongoose.model(
    collectionName,
    schema,
    collectionName
  );
}

// ============================================
// HELPER: GENERATE UNIQUE DOCUMENT ID
// ============================================

export const newId = (prefix) => {
  const timestamp = Date.now().toString(36).toUpperCase();

  const randomString = Math.random()
    .toString(36)
    .slice(2, 5)
    .toUpperCase();

  return prefix + timestamp + randomString;
};

// ============================================
// DATABASE CONNECTION
// ============================================

export const connect = (uri) => {
  return mongoose.connect(uri);
};