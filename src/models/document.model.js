import mongoose, { Schema } from "mongoose";
import {
  DOCUMENT_STORAGE_PROVIDERS,
  DOCUMENT_STORAGE_PROVIDER_VALUES,
  DOCUMENT_TYPE_VALUES,
  DOCUMENT_VERIFICATION_STATUSES,
  DOCUMENT_VERIFICATION_STATUS_VALUES,
} from "../config/constants.js";

const documentSchema = new Schema(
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
    documentType: {
      type: String,
      enum: DOCUMENT_TYPE_VALUES,
      required: true,
      index: true,
    },
    file: {
      originalName: { type: String, required: true, trim: true },
      storageProvider: {
        type: String,
        enum: DOCUMENT_STORAGE_PROVIDER_VALUES,
        default: DOCUMENT_STORAGE_PROVIDERS.LOCAL_PRIVATE,
      },
      storageKey: { type: String, required: true, trim: true },
      mimeType: { type: String, required: true, trim: true },
      sizeBytes: { type: Number, required: true, min: 1 },
      checksumSha256: { type: String, trim: true, default: "" },
    },
    verification: {
      status: {
        type: String,
        enum: DOCUMENT_VERIFICATION_STATUS_VALUES,
        default: DOCUMENT_VERIFICATION_STATUSES.PENDING,
        index: true,
      },
      remarks: { type: String, trim: true, default: "" },
      reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
      reviewedAt: { type: Date, default: null },
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    version: {
      type: Number,
      default: 1,
      min: 1,
    },
    isSuperseded: {
      type: Boolean,
      default: false,
      index: true,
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

documentSchema.index({ applicationId: 1, documentType: 1, version: -1 });
documentSchema.index({ "verification.status": 1, isSuperseded: 1 });

export const Document = mongoose.model("Document", documentSchema);
