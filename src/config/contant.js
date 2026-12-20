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
