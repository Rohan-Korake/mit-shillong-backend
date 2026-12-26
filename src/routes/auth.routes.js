import { Router } from "express";
import {
  registerUser,
  loginUser,
  verifyEmail,
  refreshAccessToken,
  forgotPassword,
  resetPassword,
  getCurrentUser,
  logoutUser,
  registerStaff,
  resendVerificationEmail,
} from "../controllers/auth.controller.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";
import {
  loginLimiter,
  authActionLimiter,
  emailActionLimiter,
} from "../middlewares/rateLimit.middleware.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";

import {
  forgotPasswordValidator,
  loginValidator,
  refreshTokenValidator,
  registerStaffValidator,
  registerValidator,
  resendEmailValidator,
  resetPasswordValidator,
  verifyEmailValidator,
} from "../validators/auth.validators.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = Router();

// Public auth routes
router.post(
  "/register",
  authActionLimiter,
  registerValidator(),
  validate,
  registerUser,
);

router.post(
  "/signup",
  authActionLimiter,
  registerValidator(),
  validate,
  registerUser,
);

router.post("/login", loginLimiter, loginValidator(), validate, loginUser);

router.post(
  "/refresh-token",
  authActionLimiter,
  refreshTokenValidator(),
  validate,
  refreshAccessToken,
);

router.get(
  "/verify-email",
  authActionLimiter,
  verifyEmailValidator(),
  validate,
  verifyEmail,
);

router.post(
  "/verify-email",
  authActionLimiter,
  verifyEmailValidator(),
  validate,
  verifyEmail,
);

router.post(
  "/resend-email",
  emailActionLimiter,
  resendEmailValidator(),
  validate,
  resendVerificationEmail,
);

router.post(
  "/forgot-password",
  emailActionLimiter,
  forgotPasswordValidator(),
  validate,
  forgotPassword,
);

router.post(
  "/reset-password",
  authActionLimiter,
  resetPasswordValidator(),
  validate,
  resetPassword,
);

router.post(
  "/reset-password/:token",
  authActionLimiter,
  resetPasswordValidator(),
  validate,
  resetPassword,
);

// Authenticated routes
router.get("/me", verifyJWT, getCurrentUser);

router.post("/logout", verifyJWT, logoutUser);

// Super Admin routes
router.post(
  "/register-staff",
  verifyJWT,
  authorizeRoles("super_admin"),
  registerStaffValidator(),
  validate,
  registerStaff,
);

export default router;
