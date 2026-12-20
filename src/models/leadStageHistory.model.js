import mongoose, { Schema } from "mongoose";
import { LEAD_STAGE_VALUES } from "../config/constants.js";

const leadStageHistorySchema = new Schema(
  {
    leadId: {
      type: Schema.Types.ObjectId,
      ref: "Lead",
      required: true,
      index: true,
    },
    fromStage: {
      type: String,
      enum: [...LEAD_STAGE_VALUES, null],
      default: null,
    },
    toStage: {
      type: String,
      enum: LEAD_STAGE_VALUES,
      required: true,
      index: true,
    },
    changedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    actorRole: {
      type: String,
      trim: true,
      default: "",
    },
    remarks: {
      type: String,
      trim: true,
      default: "",
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

// Compound index to quickly fetch a lead's stage history, sorted newest first
leadStageHistorySchema.index({ leadId: 1, createdAt: -1 });

// Guard function that rejects any attempt to edit or delete existing history records
function blockMutation(next) {
  const err = new Error(
    "LeadStageHistory is append-only and cannot be modified or deleted",
  );
  err.statusCode = 405; // HTTP 405: Method Not Allowed

  // Support both callback-style Mongoose hooks and async/throwing hooks
  if (typeof next === "function") return next(err);
  throw err;
}

// Attach the guard before common update and delete query operations
leadStageHistorySchema.pre(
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

// Compile and export the Mongoose model for use in services/controllers
export const LeadStageHistory = mongoose.model(
  "LeadStageHistory",
  leadStageHistorySchema,
);
