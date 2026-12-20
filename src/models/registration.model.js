import mongoose, { Schema } from "mongoose";
import {
  REGISTRATION_STATUSES,
  REGISTRATION_STATUS_VALUES,
} from "../config/constants.js";

const registrationSchema = new Schema(
  {
    rollNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      unique: true,
      index: true,
    },
    leadId: {
      type: Schema.Types.ObjectId,
      ref: "Lead",
      required: true,
      unique: true,
      index: true,
    },
    programCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    department: {
      type: String,
      trim: true,
      default: "",
      index: true,
    },
    intakeYear: {
      type: Number,
      required: true,
      default: 2026,
      index: true,
    },
    status: {
      type: String,
      enum: REGISTRATION_STATUS_VALUES,
      default: REGISTRATION_STATUSES.REGISTERED,
      required: true,
      index: true,
    },
    feeClearance: {
      prospectusCleared: { type: Boolean, default: false },
      admissionCleared: { type: Boolean, default: false },
      semesterCleared: { type: Boolean, default: false },
      cautionDepositCleared: { type: Boolean, default: false },
      clearedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
      clearedAt: { type: Date, default: null },
    },
    registeredBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    registeredAt: {
      type: Date,
      default: Date.now,
    },
    isLocked: {
      type: Boolean,
      default: true,
      index: true,
    },
    lockedAt: {
      type: Date,
      default: Date.now,
    },
    lockedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    remarks: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

registrationSchema.index({ intakeYear: 1, programCode: 1, status: 1 });

function blockLockedMutation(next) {
  const err = new Error(
    "Registration record is immutable once finalized; corrections require super_admin audit override",
  );
  err.statusCode = 423;
  if (typeof next === "function") return next(err);
  throw err;
}

registrationSchema.pre(
  [
    "updateOne",
    "updateMany",
    "findOneAndUpdate",
    "deleteOne",
    "deleteMany",
    "findOneAndDelete",
  ],
  blockLockedMutation,
);

export const Registration = mongoose.model("Registration", registrationSchema);
