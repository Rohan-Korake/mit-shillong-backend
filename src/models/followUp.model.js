import mongoose, { Schema } from "mongoose";

const followUpSchema = new Schema(
  {
    leadId: {
      type: Schema.Types.ObjectId,
      ref: "Lead",
      required: true,
      index: true,
    },
    scheduledAt: {
      type: Date,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "completed", "cancelled", "missed"],
      default: "pending",
      index: true,
    },
    mode: {
      type: String,
      enum: ["call", "whatsapp", "email", "sms", "in_person", "other"],
      default: "call",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

followUpSchema.index({ leadId: 1, scheduledAt: -1 });

export const FollowUp = mongoose.model("FollowUp", followUpSchema);
