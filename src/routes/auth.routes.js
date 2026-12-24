import { Router } from "express";
import {
  generateAccessAndRefreshToken,
  registerUser,
  loginUser,
  verifyEmail,
  resendVerificationEmail,
  refreshAccessToken,
  forgotPassword,
  resetPassword,
  getCurrentUser,
  logoutUser,
  registerStaff,
} from "../controllers/auth.controller.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";

const router = Router();

// Public auth routes
router.post("/register", registerUser);
router.post("/signup", registerUser);
router.post("/login", loginUser);
router.post("/refresh-token", refreshAccessToken);

router.get("/verify-email", verifyEmail);
router.post("/verify-email", verifyEmail);
router.post("/resend-email", resendVerificationEmail);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/reset-password/:token", resetPassword);

// Authenticated routes (JWT Verifications)
router.get("/me", verifyJWT, getCurrentUser);
router.post("/logout", verifyJWT, logoutUser);

// Super Admin Routes
router.post("/register-staf", verifyJWT, registerStaff);

export default router;
