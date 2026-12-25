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

export { createLead, getLeads, searchLeads, getLeadById };
