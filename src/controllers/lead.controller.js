import { Lead } from "../models/Lead.model.js";
import { apiError } from "../utils/api-error.js";
import { apiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";

// Create Lead Controller
const createLead = asyncHandler(async (req, res) => {
  const fullName = String(req.body?.fullName || "").trim();
  const email = String(req.body?.email || "")
    .trim()
    .toLowerCase();
  const phone = String(req.body?.phone || "").trim();
  const programInterested = String(req.body?.programInterested || "").trim();

  if (!fullName || !email || !phone || !programInterested) {
    throw new apiError(
      400,
      "fullName, email, phone, and programInterested are required",
    );
  }

  const existingLead = await Lead.findOne({ email, programInterested }).lean();
  if (existingLead) {
    return res
      .status(409)
      .json(
        new apiResponse(
          409,
          {},
          "A lead with this email and program already exists",
        ),
      );
  }

  const assignedCounsellor =
    req.user?.role === "counsellor"
      ? req.user._id
      : req.body?.assignedCounsellor || null;

  const lead = await Lead.create({
    fullName,
    email,
    phone,
    source: req.body?.source || "website",
    campaignId: req.body?.campaignId || null,
    assignedCounsellor,
    stage: "new",
    isLocked: false,
    nextFollowUpAt: req.body?.nextFollowUpAt || null,
    notes: String(req.body?.notes || "").trim(),
  });

  return res
    .status(200)
    .json(new apiResponse(200, { lead }, "Lead created successfully"));
});

// Get Leads Controller
const getLeads = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
  const skip = (page - 1) * limit;

  const filter = {};

  // Counsellors only see leads assigned to them
  if (req.user?.role === "counsellor") {
    filter.assignedCounsellor = req.user._id;
  }

  const [leads, total] = await Promise.all([
    Lead.find(filter)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("assignedCounsellor", "fullName email role")
      .populate("campaignId", "name source")
      .lean(),
    Lead.countDocuments(filter),
  ]);

  return res.status(200).json(
    new apiResponse(
      200,
      {
        leads,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit) || 1,
        },
      },
      "Leads retrieved successfully",
    ),
  );
});

// Search Leads Controller
const searchLeads = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
  const skip = (page - 1) * limit;

  const filter = {};

  // Counsellors only search leads assigned to them
  if (req.user?.role === "counsellor") {
    filter.assignedCounsellor = req.user._id;
  } else if (req.query.assignedCounsellor) {
    filter.assignedCounsellor = req.query.assignedCounsellor;
  }

  if (req.query.stage) {
    filter.stage = String(req.query.stage).trim();
  }

  if (req.query.source) {
    filter.source = String(req.query.source).trim();
  }

  if (req.query.campaignId) {
    filter.campaignId = req.query.campaignId;
  }

  if (req.query.programInterested) {
    filter.programInterested = new RegExp(
      escapeRegex(String(req.query.programInterested).trim()),
      "i",
    );
  }

  if (req.query.isLocked !== undefined) {
    filter.isLocked = req.query.isLocked === "true";
  }

  const q = String(req.query.q || "").trim();
  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    filter.$or = [
      { fullName: regex },
      { email: regex },
      { phone: regex },
      { programInterested: regex },
      { notes: regex },
    ];
  }

  if (req.query.nextFollowUpFrom || req.query.nextFollowUpTo) {
    filter.nextFollowUpAt = {};
    if (req.query.nextFollowUpFrom) {
      const fromDate = new Date(req.query.nextFollowUpFrom);
      if (Number.isNaN(fromDate.getTime())) {
        throw new apiError(400, "Invalid nextFollowUpFrom date");
      }
      filter.nextFollowUpAt.$gte = fromDate;
    }
    if (req.query.nextFollowUpTo) {
      const toDate = new Date(req.query.nextFollowUpTo);
      if (Number.isNaN(toDate.getTime())) {
        throw new apiError(400, "Invalid nextFollowUpTo date");
      }
      filter.nextFollowUpAt.$lte = toDate;
    }
  }

  const [leads, total] = await Promise.all([
    Lead.find(filter)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("assignedCounsellor", "fullName email role")
      .populate("campaignId", "name source")
      .lean(),
    Lead.countDocuments(filter),
  ]);

  return res.status(200).json(
    new apiResponse(
      200,
      {
        leads,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit) || 1,
        },
      },
      "Leads search completed successfully",
    ),
  );
});

// Get Lead By Id Controller
const getLeadById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res
      .status(400)
      .json(new apiResponse(400, {}, "Invalid lead ID format"));
  }

  const lead = await Lead.findById(id)
    .populate("assignedCounsellor", "fullName email role")
    .populate("campaignId", "name source")
    .lean();

  if (!lead) {
    return res.status(404).json(new apiResponse(404, {}, "Lead not found"));
  }

  if (
    req.user?.role === "counsellor" &&
    String(lead.assignedCounsellor?._id || lead.assignedCounsellor) !==
      String(req.user._id)
  ) {
    return res
      .status(403)
      .json(
        new apiResponse(
          403,
          {},
          "Forbidden: you do not have access to this lead",
        ),
      );
  }

  return res
    .status(200)
    .json(new apiResponse(200, { lead }, "Lead retrieved successfully"));
});

// Update Lead Controller
const updateLead = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res
      .status(400)
      .json(new apiResponse(400, {}, "Invalid lead ID format"));
  }

  const lead = await Lead.findById(id);
  if (!lead) {
    return res.status(404).json(new apiResponse(404, {}, "Lead not found"));
  }

  if (
    req.user?.role == "counsellor" &&
    String(lead.assignedCounsellor) !== String(req.user._id)
  ) {
    return res
      .status(403)
      .json(
        new apiResponse(
          403,
          {},
          "Forbidden: you do not have access to this lead",
        ),
      );
  }

  if (lead.isLocked && req.user?.role !== "super_admin") {
    return res
      .status(423)
      .json(new apiResponse(423, "Lead is locked and cannot be modified"));
  }

  const nextEmail =
    req.body?.email !== undefined
      ? String(req.body.email).trim().toLowerCase()
      : lead.email;
  const nextProgram =
    req.body?.programInterested !== undefined
      ? String(req.body.programInterested).trim()
      : lead.programInterested;

  if (!nextEmail || !nextProgram) {
    return res
      .status(400)
      .json(new apiResponse(200, {}, "email and programInterested Required"));
  }

  const duplicate = await Lead.findOne({
    _id: { $ne: lead._id },
    email: nextEmail,
    programInterested: nextProgram,
  }).lean();

  if (duplicate) {
    return res
      .status(409)
      .json(
        new apiResponse(
          409,
          {},
          "Another lead with this email and program already exists",
        ),
      );
  }

  if (req.body?.fullName !== undefined) {
    const fullName = String(req.body.fullName).trim();
    if (!fullName) throw new apiError(400, "fullName cannot be empty");
    lead.fullName = fullName;
  }

  if (req.body?.phone !== undefined) {
    const phone = String(req.body.phone).trim();
    if (!phone) throw new apiError(400, "phone cannot be empty");
    lead.phone = phone;
  }

  lead.email = nextEmail;
  lead.programInterested = nextProgram;

  if (req.body?.source !== undefined) lead.source = req.body.source;
  if (req.body?.campaignId !== undefined) lead.campaignId = req.body.campaignId;
  if (req.body?.lastContactedAt !== undefined) {
    lead.lastContactedAt = req.body.lastContactedAt;
  }
  if (req.body?.nextFollowUpAt !== undefined) {
    lead.nextFollowUpAt = req.body.nextFollowUpAt;
  }
  if (req.body?.notes !== undefined) {
    lead.notes = String(req.body.notes).trim();
  }

  // Only privileged roles can reassign counsellors
  if (
    req.body?.assignedCounsellor !== undefined &&
    req.user?.role !== "counsellor"
  ) {
    lead.assignedCounsellor = req.body.assignedCounsellor;
  }

  await lead.save();

  const updatedLead = await Lead.findById(lead._id)
    .populate("assignedCounsellor", "fullName email role")
    .populate("campaignId", "name source")
    .lean();

  return res
    .status(200)
    .json(
      new apiResponse(200, { lead: updatedLead }, "Lead updated successfully"),
    );
});

// Delete Lead Controller
const deleteLead = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res
      .status(400)
      .json(new apiResponse(400, {}, "Invalid lead ID format"));
  }

  const lead = await Lead.findById(id);
  if (!lead) {
    return res.status(404).json(new apiResponse(404, {}, "Lead not found"));
  }

  if (lead.isLocked) {
    return res
      .status(423)
      .json(new apiResponse(423, {}, "Lead is locked and cannot be deleted"));
  }

  if (!["super_admin", "marketing_manager"].includes(req.user?.role)) {
    return res
      .status(403)
      .json(
        new apiResponse(
          403,
          {},
          "Forbidden: you are not permitted to delete leads",
        ),
      );
  }

  await lead.deleteOne();

  return res
    .status(200)
    .json(
      new apiResponse(
        200,
        { deletedId: lead._id },
        "Lead deleted successfully",
      ),
    );
});

// Update Lead Stage Controller
const updateLeadStage = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res
      .status(400)
      .json(new apiResponse(400, {}, "Invalid lead ID format"));
  }

  const nextStage = String(req.body?.stage || "").trim();
  const remarks = String(req.body?.remarks || "").trim();
  const rejectionReason = String(req.body?.rejectionReason || "").trim();

  if (!LEAD_STAGES.includes(nextStage)) {
    throw new apiError(400, "Invalid lead stage");
  }

  if (nextStage === "rejected" && !rejectionReason) {
    return res
      .status(400)
      .json(
        new apiResponse(
          400,
          {},
          "rejectionReason is required when rejecting a lead",
        ),
      );
  }

  const lead = await Lead.findById(id);
  if (!lead) {
    return res.status(404).json(new apiResponse(404, {}, "Lead not found"));
  }

  // Counsellors can only update stages on leads assigned to them
  if (
    req.user?.role == "counsellor" &&
    String(lead.assignedCounsellor) !== String(req.user._id)
  ) {
    return res
      .status(403)
      .json(
        new apiResponse(
          403,
          {},
          "Forbidden: you do not have access to this lead",
        ),
      );
  }

  // Block stage changes once a lead is locked (e.g., registered / handed over)
  if (lead.isLocked) {
    return res
      .status(423)
      .json(new apiResponse(423, "Lead is locked and cannot be modified"));
  }

  const previousStage = lead.stage;
  if (previousStage === nextStage) {
    return res
      .status(409)
      .json(new apiResponse(409, `Lead is already in stage '${nextStage}'`));
  }

  lead.stage = nextStage;
  lead.stageUpdatedAt = new Date();
  if (nextStage === "rejected") {
    lead.rejectionReason = rejectionReason;
  }

  await lead.save();

  // Append-only stage history record
  const historyEntry = await LeadStageHistory.create({
    leadId: lead._id,
    fromStage: previousStage,
    toStage: nextStage,
    changedBy: req.user._id,
    actorRole: req.user.role || "",
    remarks: remarks || rejectionReason,
  });

  return res
    .status(200)
    .json(
      new apiResponse(
        200,
        { lead, historyEntry },
        "Lead stage updated successfully",
      ),
    );
});

// Get Lead History Controller
const getLeadHistory = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res
      .status(400)
      .json(new apiResponse(400, {}, "Invalid lead ID format"));
  }

  const lead = await Lead.findById(id).select("assignedCounsellor").lean();
  if (!lead) {
    return res.status(404).json(new apiResponse(404, {}, "Lead not found"));
  }

  // Counsellors can only view history for leads assigned to them
  if (
    req.user?.role === "counsellor" &&
    String(lead.assignedCounsellor) !== String(req.user._id)
  ) {
    return res
      .status(403)
      .json(
        new apiResponse(
          403,
          {},
          "Forbidden: you do not have access to this lead",
        ),
      );
  }

  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
  const skip = (page - 1) * limit;

  const filter = { leadId: lead._id };

  const [history, total] = await Promise.all([
    LeadStageHistory.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("changedBy", "fullName email role")
      .lean(),
    LeadStageHistory.countDocuments(filter),
  ]);

  return res.status(200).json(
    new apiResponse(
      200,
      {
        leadId: lead._id,
        history,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit) || 1,
        },
      },
      "Lead stage history retrieved successfully",
    ),
  );
});

// Get Lead FollowUps Controller
const getLeadFollowUps = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res
      .status(400)
      .json(new apiResponse(400, {}, "Invalid lead ID format"));
  }

  const lead = await Lead.findById(id).select("assignedCounsellor").lean();
  if (!lead) {
    return res.status(404).json(new apiResponse(404, {}, "Lead not found"));
  }

  // Counsellors can only view history for leads assigned to them
  if (
    req.user?.role === "counsellor" &&
    String(lead.assignedCounsellor) !== String(req.user._id)
  ) {
    return res
      .status(403)
      .json(
        new apiResponse(
          403,
          {},
          "Forbidden: you do not have access to this lead",
        ),
      );
  }

  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
  const skip = (page - 1) * limit;

  const filter = { leadId: lead._id };

  if (req.query.status) {
    filter.status = String(req.query.status).trim();
  }

  const [followUps, total] = await Promise.all([
    FollowUp.find(filter)
      .sort({ scheduledAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("createdBy", "fullName email role")
      .lean(),
    FollowUp.countDocuments(filter),
  ]);

  return res.status(200).json(
    new apiResponse(
      200,
      {
        leadId: lead._id,
        followUps,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit) || 1,
        },
      },
      "Lead follow-ups retrieved successfully",
    ),
  );
});

export {
  createLead,
  getLeads,
  searchLeads,
  getLeadById,
  updateLead,
  deleteLead,
  updateLeadStage,
  getLeadHistory,
  getLeadFollowUps,
};
