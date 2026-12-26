import mongoose, { Schema } from "mongoose";
import {
  LEAD_SOURCE_VALUES,
  LEAD_SOURCES,
  LEAD_STAGES,
} from "../config/contant.js";

// Create Lead Schema
const leadSchema = new Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    location: {
      city: { type: String, trim: true, default: "" },
      district: { type: String, trim: true, default: "" },
      state: { type: String, trim: true, default: "" },
    },
    preferredProgram: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    intakeYear: {
      type: Number,
      default: 2026,
      index: true,
    },
    campaignId: {
      type: Schema.Types.ObjectId,
      ref: "Campaign",
      default: null,
      index: true,
    },
    source: {
      type: String,
      enum: LEAD_SOURCE_VALUES,
      default: LEAD_SOURCES.WALK_IN,
      index: true,
    },
    sourceTag: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },
    stage: {
      type: String,
      enum: LEAD_STAGES,
      default: "new",
      required: true,
      index: true,
    },
    stageUpdatedAt: {
      type: Date,
      default: Date.now,
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: "",
    },
    assignedCounsellor: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: "Application",
      default: null,
    },
    lastContactedAt: {
      type: Date,
      default: null,
    },
    nextFollowUpAt: {
      type: Date,
      default: null,
    },
    notes: {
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

// Helps to search the data fater for kanban
leadSchema.index({ stage: 1, assignedCounsellor: 1, updatedAt: -1 });
leadSchema.index({ campaignId: 1, stage: 1 });

export const Lead = mongoose.model("Lead", leadSchema);
