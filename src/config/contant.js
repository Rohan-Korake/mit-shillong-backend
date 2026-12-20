// User Roles
export const USER_ROLES = Object.freeze({
  SUPER_ADMIN: "super_admin",
  MARKETING_MANAGER: "marketing_manager",
  COUNSELLOR: "counsellor",
  VERIFICATION_OFFICER: "verification_officer",
  FINANCE: "finance",
  REGISTRAR: "registrar",
  ACADEMIC_DEPT: "academic_dept",
});

export const USER_ROLE_VALUES = Object.freeze(Object.values(USER_ROLES));

// Lead Stages
export const LEAD_STAGES = Object.freeze({
  NEW: "new",
  CONTACTED: "contacted",
  NURTURING: "nurturing",
  APPLIED: "applied",
  VERIFIED: "verified",
  ADMITTED: "admitted",
  REGISTERED: "registered",
  HANDED_OVER: "handed_over",
  REJECTED: "rejected",
});

export const LEAD_STAGE_VALUES = Object.freeze(Object.values(LEAD_STAGES));

// Lead Soruces
export const LEAD_SOURCES = Object.freeze({
  SCHOOL_VISIT: "school_visit",
  SEMINAR: "seminar",
  GOOGLE_ADS: "google_ads",
  META_ADS: "meta_ads",
  NEWSPAPER: "newspaper",
  REFERRAL: "referral",
  EDUCATION_FAIR: "education_fair",
  WALK_IN: "walk_in",
  OTHER: "other",
});

export const LEAD_SOURCE_VALUES = Object.freeze(Object.values(LEAD_SOURCES));

// Application Category
export const APPLICANT_CATEGORIES = Object.freeze({
  GENERAL: "general",
  OBC: "obc",
  SC: "sc",
  ST: "st",
  EWS: "ews",
  OTHER: "other",
});

export const APPLICANT_CATEGORY_VALUES = Object.freeze(
  Object.values(APPLICANT_CATEGORIES),
);

// Application Status
export const APPLICATION_STATUSES = Object.freeze({
  DRAFT: "draft",
  SUBMITTED: "submitted",
  UNDER_VERIFICATION: "under_verification",
  VERIFIED: "verified",
  REJECTED: "rejected",
  SEAT_BOOKED: "seat_booked",
  REGISTERED: "registered",
  HANDED_OVER: "handed_over",
});

export const APPLICATION_STATUS_VALUES = Object.freeze(
  Object.values(APPLICATION_STATUSES),
);

// Eligibility Status
export const ELIGIBILITY_STATUSES = Object.freeze({
  PENDING: "pending",
  ELIGIBLE: "eligible",
  INELIGIBLE: "ineligible",
  WAIVED_REVIEW: "waived_review",
});

export const ELIGIBILITY_STATUS_VALUES = Object.freeze(
  Object.values(ELIGIBILITY_STATUSES),
);

// Document Types
export const DOCUMENT_TYPES = Object.freeze({
  TWELFTH_MARKSHEET: "twelfth_marksheet",
  TENTH_MARKSHEET: "tenth_marksheet",
  TRANSFER_CERTIFICATE: "transfer_certificate",
  MIGRATION_CERTIFICATE: "migration_certificate",
  CATEGORY_CERTIFICATE: "category_certificate",
  ENTRANCE_SCORECARD: "entrance_scorecard",
  PHOTO_ID: "photo_id",
  PASSPORT_PHOTO: "passport_photo",
  OTHER: "other",
});

export const DOCUMENT_TYPE_VALUES = Object.freeze(
  Object.values(DOCUMENT_TYPES),
);

// Document Verification Status
export const DOCUMENT_VERIFICATION_STATUSES = Object.freeze({
  PENDING: "pending",
  VERIFIED: "verified",
  REJECTED: "rejected",
  REUPLOAD_REQUIRED: "reupload_required",
});

export const DOCUMENT_VERIFICATION_STATUS_VALUES = Object.freeze(
  Object.values(DOCUMENT_VERIFICATION_STATUSES),
);

// Fees Type
export const FEE_TYPES = Object.freeze({
  PROSPECTUS: "prospectus",
  ADMISSION: "admission",
  SEMESTER: "semester",
  CAUTION_DEPOSIT: "caution_deposit",
  OTHER: "other",
});

export const FEE_TYPE_VALUES = Object.freeze(Object.values(FEE_TYPES));

// Payment Mode
export const PAYMENT_MODES = Object.freeze({
  UPI: "upi",
  CARD: "card",
  NET_BANKING: "net_banking",
  BANK_TRANSFER: "bank_transfer",
  DD: "demand_draft",
  CASH: "cash",
});

export const PAYMENT_MODE_VALUES = Object.freeze(Object.values(PAYMENT_MODES));

// Payment Status
export const PAYMENT_STATUSES = Object.freeze({
  PENDING: "pending",
  VERIFIED: "verified",
  FAILED: "failed",
  REFUNDED: "refunded",
});

export const PAYMENT_STATUS_VALUES = Object.freeze(
  Object.values(PAYMENT_STATUSES),
);

// Registration Status
export const REGISTRATION_STATUSES = Object.freeze({
  PENDING_LOCK: "pending_lock",
  REGISTERED: "registered",
  LOCKED: "locked",
  CANCELLED: "cancelled",
});

export const REGISTRATION_STATUS_VALUES = Object.freeze(
  Object.values(REGISTRATION_STATUSES),
);

// Handover Status
export const HANDOVER_STATUSES = Object.freeze({
  INITIATED: "initiated",
  IN_TRANSIT: "in_transit",
  ACKNOWLEDGED: "acknowledged",
  DISPUTED: "disputed",
});

export const HANDOVER_STATUS_VALUES = Object.freeze(
  Object.values(HANDOVER_STATUSES),
);

// Handover Modes
export const HANDOVER_MODES = Object.freeze({
  DIGITAL: "digital",
  PHYSICAL: "physical",
  HYBRID: "hybrid",
});

export const HANDOVER_MODE_VALUES = Object.freeze(
  Object.values(HANDOVER_MODES),
);

// Audit Actions
export const AUDIT_ACTIONS = Object.freeze({
  AUTH_LOGIN: "auth_login",
  AUTH_REFRESH: "auth_refresh",
  STAFF_CREATED: "staff_created",
  ROLE_UPDATED: "role_updated",
  STAGE_CHANGED: "stage_changed",
  APPLICATION_CREATED: "application_created",
  ELIGIBILITY_CHECKED: "eligibility_checked",
  DOCUMENT_UPLOADED: "document_uploaded",
  DOCUMENT_VERIFIED: "document_verified",
  FEE_RECORDED: "fee_recorded",
  FEE_VERIFIED: "fee_verified",
  REGISTRATION_FINALIZED: "registration_finalized",
  RECORD_LOCKED: "record_locked",
  HANDOVER_INITIATED: "handover_initiated",
  HANDOVER_ACKNOWLEDGED: "handover_acknowledged",
});

export const AUDIT_ACTION_VALUES = Object.freeze(Object.values(AUDIT_ACTIONS));
