import mongoose, { Schema } from "mongoose";
import {
  APPLICANT_CATEGORIES,
  APPLICANT_CATEGORY_VALUES,
  APPLICATION_STATUSES,
  APPLICATION_STATUS_VALUES,
  ELIGIBILITY_STATUSES,
  ELIGIBILITY_STATUS_VALUES,
} from "../config/constants.js";

const applicationSchema = new Schema(
  {
    applicationNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    leadId: {
      type: Schema.Types.ObjectId,
      ref: "Lead",
      required: true,
      unique: true,
      index: true,
    },
    program: {
      code: {
        type: String,
        required: true,
        uppercase: true,
        trim: true,
        index: true,
      },
      name: {
        type: String,
        required: true,
        trim: true,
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
      quotaType: {
        type: String,
        enum: ["regular", "management", "merit", "nri", "other"],
        default: "regular",
      },
    },
    applicant: {
      fullName: { type: String, required: true, trim: true },
      email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        index: true,
      },
      phone: { type: String, required: true, trim: true, index: true },
      alternatePhone: { type: String, trim: true, default: "" },
      dateOfBirth: { type: Date },
      gender: {
        type: String,
        enum: ["male", "female", "other", "prefer_not_to_say"],
        default: "prefer_not_to_say",
      },
      category: {
        type: String,
        enum: APPLICANT_CATEGORY_VALUES,
        default: APPLICANT_CATEGORIES.GENERAL,
        index: true,
      },
      address: {
        line1: { type: String, trim: true, default: "" },
        city: { type: String, trim: true, default: "" },
        district: { type: String, trim: true, default: "" },
        state: { type: String, trim: true, default: "" },
        pincode: { type: String, trim: true, default: "" },
      },
    },

    // 12th & entrance scores for AICTE / eligibility checks
    academics: {
      twelfthBoard: { type: String, trim: true, default: "" },
      twelfthSchool: { type: String, trim: true, default: "" },
      twelfthRollNumber: { type: String, trim: true, default: "" },
      twelfthYear: { type: Number },
      twelfthAggregatePct: { type: Number, min: 0, max: 100 },
      physicsMarks: { type: Number, min: 0, max: 100 },
      chemistryMarks: { type: Number, min: 0, max: 100 },
      mathematicsMarks: { type: Number, min: 0, max: 100 },
      pcmPct: { type: Number, min: 0, max: 100 },
      entranceExam: { type: String, trim: true, default: "" },
      entranceScore: { type: Number, min: 0 },
    },

    // Eligibility verification audit block
    eligibility: {
      status: {
        type: String,
        enum: ELIGIBILITY_STATUS_VALUES,
        default: ELIGIBILITY_STATUSES.PENDING,
        index: true,
      },
      ruleVersion: { type: String, trim: true, default: "AICTE-2026" },
      isEligible: { type: Boolean, default: false },
      remarks: { type: String, trim: true, default: "" },
      checkedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
      checkedAt: { type: Date, default: null },
    },

    // Overall application workflow state
    status: {
      type: String,
      enum: APPLICATION_STATUS_VALUES,
      default: APPLICATION_STATUSES.DRAFT,
      required: true,
      index: true,
    },

    // Staff assignments & verification trail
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
    verifiedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: "",
    },

    // Lightweight financial & handover summary pointers
    feeSummary: {
      prospectusPaid: { type: Boolean, default: false },
      admissionFeePaid: { type: Boolean, default: false },
      totalPaidAmount: { type: Number, min: 0, default: 0 },
      lastTransactionId: {
        type: Schema.Types.ObjectId,
        ref: "FeeTransaction",
        default: null,
      },
    },

    registrationId: {
      type: Schema.Types.ObjectId,
      ref: "Registration",
      default: null,
    },
    handoverId: {
      type: Schema.Types.ObjectId,
      ref: "HandoverLog",
      default: null,
    },

    submittedAt: {
      type: Date,
      default: null,
    },

    // Post-registration immutability lock
    isLocked: {
      type: Boolean,
      default: false,
      index: true,
    },
    lockedAt: {
      type: Date,
      default: null,
    },
    lockedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Compound indexes for verification queues and department dashboards
applicationSchema.index({ status: 1, "program.department": 1, createdAt: -1 });
applicationSchema.index({ "program.intakeYear": 1, "eligibility.status": 1 });

// Safety net: block direct query updates targeting locked applications
function blockLockedMutation(next) {
  const filter = typeof this.getFilter === "function" ? this.getFilter() : {};
  const update = typeof this.getUpdate === "function" ? this.getUpdate() : {};
  const sets = update?.$set || update || {};

  // Allow explicit unlock only if a service intentionally flips isLocked to false
  const isUnlocking =
    Object.prototype.hasOwnProperty.call(sets, "isLocked") &&
    sets.isLocked === false;

  if (filter.isLocked === true && !isUnlocking) {
    const err = new Error(
      "Application is locked after registration and cannot be modified",
    );
    err.statusCode = 423;
    if (typeof next === "function") return next(err);
    throw err;
  }

  if (typeof next === "function") return next();
}

applicationSchema.pre(
  ["updateOne", "updateMany", "findOneAndUpdate"],
  blockLockedMutation,
);

export const Application = mongoose.model("Application", applicationSchema);
