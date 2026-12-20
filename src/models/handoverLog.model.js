import mongoose, { Schema } from "mongoose";
import {
  HANDOVER_MODES,
  HANDOVER_MODE_VALUES,
  HANDOVER_STATUSES,
  HANDOVER_STATUS_VALUES,
} from "../config/constants.js";

const handoverLogSchema = new Schema(
  {
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      index: true,
    },
    registrationId: {
      type: Schema.Types.ObjectId,
      ref: "Registration",
      required: true,
      index: true,
    },
    leadId: {
      type: Schema.Types.ObjectId,
      ref: "Lead",
      required: true,
      index: true,
    },
    rollNumber: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    department: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    programCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    intakeYear: {
      type: Number,
      required: true,
      default: 2026,
      index: true,
    },
    mode: {
      type: String,
      enum: HANDOVER_MODE_VALUES,
      default: HANDOVER_MODES.HYBRID,
    },
    status: {
      type: String,
      enum: HANDOVER_STATUS_VALUES,
      default: HANDOVER_STATUSES.INITIATED,
      required: true,
      index: true,
    },
    checklist: {
      applicationForm: { type: Boolean, default: true },
      verifiedMarksheets: { type: Boolean, default: false },
      feeReceipts: { type: Boolean, default: false },
      registrationCopy: { type: Boolean, default: false },
    },
    initiatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    initiatedAt: {
      type: Date,
      default: Date.now,
    },
    acknowledgedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    acknowledgedAt: {
      type: Date,
      default: null,
    },
    remarks: {
      type: String,
      trim: true,
      default: "",
    },
    disputeReason: {
      type: String,
      trim: true,
      default: "",
    },
    isLocked: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

handoverLogSchema.index({ department: 1, status: 1, createdAt: -1 });

export const HandoverLog = mongoose.model("HandoverLog", handoverLogSchema);
