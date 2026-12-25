import { Router } from "express";
import {
  createLead,
  getLeads,
  searchLeads,
  getLeadById,
  updateLead,
  deleteLead,
  updateLeadStage,
  getLeadHistory,
  getLeadFollowUps,o
} from "../controllers/lead.controller.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  leadReadLimiter,
  leadWriteLimiter,
} from "../middlewares/rateLimit.middleware.js";
import {
  createLeadValidator,
  getLeadsQueryValidator,
  leadFollowUpsQueryValidator,
  leadHistoryQueryValidator,
  leadIdParamValidator,
  searchLeadsQueryValidator,
  updateLeadStageValidator,
  updateLeadValidator,
} from "../validators/lead.validators.js";

const router = Router();

router.use(verifyJWT);

router.get(
  "/",
  authorizeRoles("super_admin", "marketing_manager", "counsellor"),
  leadReadLimiter,
  getLeadsQueryValidator(),
  validate,
  getLeads,
);

router.get(
  "/search",
  authorizeRoles("super_admin", "marketing_manager", "counsellor"),
  leadReadLimiter,
  searchLeadsQueryValidator(),
  validate,
  searchLeads,
);

router.post(
  "/",
  authorizeRoles("super_admin", "marketing_manager", "counsellor"),
  leadWriteLimiter,
  createLeadValidator(),
  validate,
  createLead,
);

router.patch(
  "/:id/stage",
  authorizeRoles(
    "super_admin",
    "marketing_manager",
    "counsellor",
    "verification_officer",
    "finance",
    "registrar",
    "academic_dept",
  ),
  leadWriteLimiter,
  leadIdParamValidator(),
  updateLeadStageValidator(),
  validate,
  updateLeadStage,
);

router.get(
  "/:id/history",
  authorizeRoles(
    "super_admin",
    "marketing_manager",
    "counsellor",
    "verification_officer",
    "finance",
    "registrar",
    "academic_dept",
  ),
  leadReadLimiter,
  leadIdParamValidator(),
  leadHistoryQueryValidator(),
  validate,
  getLeadHistory,
);

router.get(
  "/:id/follow-ups",
  authorizeRoles("super_admin", "marketing_manager", "counsellor"),
  leadReadLimiter,
  leadIdParamValidator(),
  leadFollowUpsQueryValidator(),
  validate,
  getLeadFollowUps,
);

router.get(
  "/:id",
  authorizeRoles("super_admin", "marketing_manager", "counsellor"),
  leadReadLimiter,
  leadIdParamValidator(),
  validate,
  getLeadById,
);

router.put(
  "/:id",
  authorizeRoles("super_admin", "marketing_manager", "counsellor"),
  leadWriteLimiter,
  leadIdParamValidator(),
  updateLeadValidator(),
  validate,
  updateLead,
);

router.delete(
  "/:id",
  authorizeRoles("super_admin", "marketing_manager"),
  leadWriteLimiter,
  leadIdParamValidator(),
  validate,
  deleteLead,
);

export default router;
