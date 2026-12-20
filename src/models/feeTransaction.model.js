import mongoose, { Schema } from "mongoose";
import {
  FEE_TYPE_VALUES,
  PAYMENT_MODE_VALUES,
  PAYMENT_MODES,
  PAYMENT_STATUSES,
  PAYMENT_STATUS_VALUES,
} from "../config/constants.js";

const feeTransactionSchema = new Schema(
  {
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      index: true,
    },
    leadId: {
      type: Schema.Types.ObjectId,
      ref: "Lead",
      required: true,
      index: true,
    },
    feeType: {
      type: String,
      enum: FEE_TYPE_VALUES,
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "INR",
      uppercase: true,
      trim: true,
    },
    paymentMode: {
      type: String,
      enum: PAYMENT_MODE_VALUES,
      default: PAYMENT_MODES.UPI,
    },
    referenceNumber: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      index: true,
    },
    status: {
      type: String,
      enum: PAYMENT_STATUS_VALUES,
      default: PAYMENT_STATUSES.PENDING,
      index: true,
    },
    receiptNumber: {
      type: String,
      trim: true,
      default: "",
      index: true,
    },
    paidAt: {
      type: Date,
      default: Date.now,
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
    remarks: {
      type: String,
      trim: true,
      default: "",
    },
    recordedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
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

feeTransactionSchema.index({ applicationId: 1, status: 1, createdAt: -1 });

export const FeeTransaction = mongoose.model(
  "FeeTransaction",
  feeTransactionSchema,
);
