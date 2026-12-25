import { body, param, query } from "express-validator";
import { LEAD_STAGE_VALUES, LEAD_SOURCE_VALUES } from "../config/constants.js";

// Mongo DB Id Validator
const mongoIdParam = (name = "id") =>
  param(name).isMongoId().withMessage(`Invalid ${name} format`);

// Pagination Queries Validator
const paginationQueries = () => [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("limit must be between 1 and 100"),
];

// Lead Id Params Validator
export const leadIdParamValidator = () => [mongoIdParam("id")];

// Get Lead Query Validator
export const getLeadsQueryValidator = () => [...paginationQueries()];

// Search Leads Query Validators
export const searchLeadsQueryValidator = () => [
  ...paginationQueries(),
  query("q").optional().trim().isString().isLength({ max: 200 }),
  query("stage")
    .optional()
    .trim()
    .isIn(LEAD_STAGE_VALUES)
    .withMessage("Invalid lead stage filter"),
  query("source")
    .optional()
    .trim()
    .isIn(LEAD_SOURCE_VALUES)
    .withMessage("Invalid lead source filter"),
  query("campaignId").optional().isMongoId().withMessage("Invalid campaignId"),
  query("assignedCounsellor")
    .optional()
    .isMongoId()
    .withMessage("Invalid assignedCounsellor"),
  query("programInterested")
    .optional()
    .trim()
    .isString()
    .isLength({ max: 120 }),
  query("isLocked")
    .optional()
    .isBoolean()
    .withMessage("isLocked must be true or false"),
  query("nextFollowUpFrom")
    .optional()
    .isISO8601()
    .withMessage("nextFollowUpFrom must be a valid ISO date"),
  query("nextFollowUpTo")
    .optional()
    .isISO8601()
    .withMessage("nextFollowUpTo must be a valid ISO date"),
];

// Create Lead Validator
export const createLeadValidator = () => [
  body("fullName").trim().notEmpty().withMessage("fullName is required"),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("email is required")
    .isEmail()
    .withMessage("Invalid email")
    .normalizeEmail(),
  body("phone").trim().notEmpty().withMessage("phone is required"),
  body("programInterested")
    .trim()
    .notEmpty()
    .withMessage("programInterested is required"),
  body("source")
    .optional()
    .trim()
    .isIn(LEAD_SOURCE_VALUES)
    .withMessage("Invalid lead source"),
  body("campaignId")
    .optional({ nullable: true })
    .isMongoId()
    .withMessage("Invalid campaignId"),
  body("assignedCounsellor")
    .optional({ nullable: true })
    .isMongoId()
    .withMessage("Invalid assignedCounsellor"),
  body("nextFollowUpAt")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("nextFollowUpAt must be a valid ISO date"),
  body("notes").optional().trim().isString().isLength({ max: 2000 }),
  body("stage")
    .not()
    .exists()
    .withMessage("stage cannot be set on create; use PATCH /:id/stage"),
  body("isLocked")
    .not()
    .exists()
    .withMessage("isLocked cannot be set by client"),
];

// Update Lead Validator
export const updateLeadValidator = () => [
  body("fullName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("fullName cannot be empty"),
  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("Invalid email")
    .normalizeEmail(),
  body("phone")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("phone cannot be empty"),
  body("programInterested")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("programInterested cannot be empty"),
  body("source")
    .optional()
    .trim()
    .isIn(LEAD_SOURCE_VALUES)
    .withMessage("Invalid lead source"),
  body("campaignId")
    .optional({ nullable: true })
    .isMongoId()
    .withMessage("Invalid campaignId"),
  body("assignedCounsellor")
    .optional({ nullable: true })
    .isMongoId()
    .withMessage("Invalid assignedCounsellor"),
  body("lastContactedAt")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("lastContactedAt must be a valid ISO date"),
  body("nextFollowUpAt")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("nextFollowUpAt must be a valid ISO date"),
  body("notes").optional().trim().isString().isLength({ max: 2000 }),
  body("stage")
    .not()
    .exists()
    .withMessage("stage must be updated via PATCH /:id/stage"),
  body("isLocked")
    .not()
    .exists()
    .withMessage("isLocked cannot be modified directly"),
];

// Update Lead Stage Validator
export const updateLeadStageValidator = () => [
  body("stage")
    .trim()
    .notEmpty()
    .withMessage("stage is required")
    .isIn(LEAD_STAGE_VALUES)
    .withMessage("Invalid lead stage"),
  body("remarks").optional().trim().isString().isLength({ max: 1000 }),
  body("rejectionReason").optional().trim().isString().isLength({ max: 1000 }),
];

// Lead History Query Validator
export const leadHistoryQueryValidator = () => [...paginationQueries()];

// Lead FollowUps Query Validator
export const leadFollowUpsQueryValidator = () => [
  ...paginationQueries(),
  query("status")
    .optional()
    .trim()
    .isIn(["pending", "completed", "cancelled", "missed"])
    .withMessage("Invalid follow-up status"),
];
