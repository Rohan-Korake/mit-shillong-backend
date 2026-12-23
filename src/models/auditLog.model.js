import mongoose, { Schema } from "mongoose";
import { AUDIT_ACTION_VALUES, USER_ROLE_VALUES } from "../config/constants.js";

const auditLogSchema = new Schema(
  {
    actorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    actorRole: {
      type: String,
      enum: [...USER_ROLE_VALUES, "system", "anonymous"],
      default: "system",
      index: true,
    },
    action: {
      type: String,
      enum: AUDIT_ACTION_VALUES,
      required: true,
      index: true,
    },
    entityType: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    entityId: {
      type: Schema.Types.ObjectId,
      default: null,
      index: true,
    },
    before: {
      type: Schema.Types.Mixed,
      default: null,
    },
    after: {
      type: Schema.Types.Mixed,
      default: null,
    },
    request: {
      method: { type: String, trim: true, default: "" },
      path: { type: String, trim: true, default: "" },
      ip: { type: String, trim: true, default: "" },
      userAgent: { type: String, trim: true, default: "" },
    },
    remarks: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

auditLogSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });
auditLogSchema.index({ actorId: 1, createdAt: -1 });

function blockMutation(next) {
  const err = new Error(
    "AuditLog is append-only and cannot be modified or deleted",
  );
  err.statusCode = 405;
  if (typeof next === "function") return next(err);
  throw err;
}

auditLogSchema.pre(
  [
    "updateOne",
    "updateMany",
    "findOneAndUpdate",
    "deleteOne",
    "deleteMany",
    "findOneAndDelete",
  ],
  blockMutation,
);

export const AuditLog = mongoose.model("AuditLog", auditLogSchema);
