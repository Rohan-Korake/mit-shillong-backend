import { apiError } from "../utils/api-error.js";

export const authorizeRoles =
  (...allowedRoles) =>
  (req, _res, next) => {
    if (!req.user) {
      return next(new apiError(401, "Unauthorized Request"));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new apiError(403, "Forbidden: insufficient permissions"));
    }
    return next();
  };
