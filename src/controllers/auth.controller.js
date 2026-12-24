import crypto from "crypto";
import { User } from "../models/user.model.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendEmail } from "../services/email.service.js";
import emailVerificationTemplate from "../utils/templates/emailVerification.js";

const EMAIL_VERIFICATION_EXPIRY_MS = 24 * 60 * 60 * 1000;
const PASSWORD_RESET_EXPIRY_MS = 15 * 60 * 1000;
const STAFF_ACTIVATION_EXPIRY_MS = 24 * 60 * 60 * 1000;

const hashToken = (token) =>
  crypto.createHash("sha256").update(String(token)).digest("hex");

// Generate and persist JWT access + refresh tokens for an existing user
const generateAccessAndRefreshToken = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new apiError(404, "User not found");
  }

  try {
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // Store a hash rather than the raw refresh token
    user.refreshToken = hashToken(refreshToken);
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    if (error instanceof apiError) {
      throw error;
    }
    throw new apiError(
      500,
      "Something went wrong while generating access and refresh tokens",
    );
  }
};

// Register User Controller
const registerUser = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();
  const username = String(req.body.username || "")
    .trim()
    .toLowerCase();
  const password = String(req.body.password || "");

  if (!email || !username || !password) {
    return res
      .status(400)
      .json(
        new apiResponse(400, {}, "Email, username, and password are required"),
      );
  }

  const existedUser = await User.findOne({
    $or: [{ email }, { username }],
  }).lean();

  if (existedUser) {
    return res
      .status(409)
      .json(
        new apiResponse(409, {}, "User with email or username already exists"),
      );
  }

  const user = await User.create({
    email,
    username,
    password,
    isEmailVerified: false,
  });

  const { unHashedToken, hashedToken, tokenExpiry } =
    user.generateTemporaryToken(EMAIL_VERIFICATION_EXPIRY_MS);

  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpiry = tokenExpiry;
  await user.save({ validateBeforeSave: false });

  const verificationUrl = `${process.env.VERIFY_EMAIL_URL}?token=${unHashedToken}&email=${encodeURIComponent(user.email)}`;
  const mailContent = emailVerificationTemplate({
    recipientName: user.username,
    verificationUrl,
    expiryHours: 24,
  });

  await sendEmail({
    email: user.email,
    subject: mailContent.subject,
    text: mailContent.text,
    html: mailContent.html,
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry",
  );

  return res
    .status(201)
    .json(
      new apiResponse(
        201,
        { user: createdUser },
        "User registered successfully. Verification email sent.",
      ),
    );
});

// Login User Controller
const loginUser = asyncHandler(async (rer, res) => {
  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();
  const password = String(req.body.password || "");

  if (!email || !password) {
    return res
      .status(400)
      .json(new apiResponse(400, {}, "Email and password are required"));
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    return res
      .status(401)
      .json(new apiResponse(401, {}, "Invalid credentials"));
  }

  if (user.isActive == false) {
    return res
      .status(403)
      .json(new apiResponse(403, {}, "Account is deactivated"));
  }

  // Check Password is valid or not
  const isPasswordValid = await user.isPasswordCorrect(password);
  if (!isPasswordValid) {
    return res
      .status(401)
      .json(new apiResponse(401, {}, "Invalid credentials"));
  }

  if (user.isActive == false) {
    return res
      .status(403)
      .json(
        new apiResponse(
          403,
          { requiresEmailVerification: true },
          "Email not verified. Check your inbox or request a new verification link.",
        ),
      );
  }

  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  user.refreshToken = hashToken(refreshToken);
  await user.save({ validateBeforeSave: false });

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationTokenExpiry -forgotPasswordToken -forgotPasswordTokenExpiry",
  );

  const isProd = process.env.NODE_ENV === "production";
  const cookieBase = {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, {
      ...cookieBase,
      maxAge: 15 * 60 * 1000,
    })
    .cookie("refreshToken", refreshToken, {
      ...cookieBase,
      path: "/api/v1/auth/refresh",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .json(new apiResponse(200, { user: loggedInUser }, "Login successful"));
});

// Verify Email Controller
const verifyEmail = asyncHandler(async (req, res) => {
  const rawToken = String(
    req.body?.verificationToken || req.body?.token || req.query?.token || "",
  ).trim();

  if (!rawToken) {
    return res
      .status(400)
      .json(new apiResponse(400, {}, "Verification token is required"));
  }

  const hashedToken = hashToken(rawToken);

  // Match the hashed token and confirm it has not expired
  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpiry: { $gt: new Date() },
  }).select("+emailVerificationToken");

  if (!user) {
    return res
      .status(401)
      .json(new apiResponse(401, {}, "Invalid or expired verification token"));
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpiry = undefined;

  // Skip unrelated schema validations
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new apiResponse(200, {}, "Email verified successfully"));
});

// Resend Verifitcation Email Controller
const resendVerificationEmail = asyncHandler(async (req, res) => {
  const email = String(req.body?.email || "")
    .trim()
    .toLowerCase();

  if (!email) {
    return res.status(400).json(new apiResponse(400, {}, "Email is required"));
  }

  const genericMessage =
    "If an unverified account exists for this email, a verification link has been sent.";

  const user = await User.findOne({ email }).select(
    "+emailVerificationToken +emailVerificationExpiry",
  );

  if (!user || user.isEmailVerified || user.isActive == false) {
    return res.status(200).json(new apiResponse(200, {}, genericMessage));
  }

  // Generate New Token
  const { unHashedToken, hashedToken, tokenExpiry } =
    user.generateTemporaryToken(EMAIL_VERIFICATION_EXPIRY_MS);

  user.emailVerificationToken = hashedToken;
  user.emailVerificationTokenExpiry = tokenExpiry;
  await user.save({ validateBeforeSave: false });

  const baseVerifyUrl = String(process.env.VERIFY_EMAIL_URL || "").trim();
  const verificationUrl = `${baseVerifyUrl}?token=${encodeURIComponent(unHashedToken)}&email=${encodeURIComponent(user.email)}`;

  const mailContent = emailVerificationTemplate({
    recipientName: user.username,
    verificationUrl,
    expiryHours: 24,
  });

  try {
    await sendEmail({
      email: user.email,
      subject: mailContent.subject,
      text: mailContent.text,
      html: mailContent.html,
    });
  } catch (error) {
    // Log internally, but avoid leaking SMTP/provider details to the client
    console.error(
      "Failed to send verification email:",
      error?.message || error,
    );
    return res
      .status(503)
      .json(
        new apiResponse(
          503,
          {},
          "Unable to send verification email right now. Please try again later.",
        ),
      );
  }

  return res.status(200).json(new apiResponse(200, {}, genericMessage));
});

// Refresh Access Token Controller
const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies?.refreshToken || req.body?.refreshToken;

  if (!incomingRefreshToken) {
    return res
      .status(401)
      .json(new apiResponse(401, {}, "Refresh token is required"));
  }

  const secret = process.env.REFRESH_TOKEN_SECRET;
  if (!secret) {
    return res
      .status(500)
      .json(new apiResponse(500, {}, "Refresh token secret is not configured"));
  }

  let decodedToken;
  try {
    decodedToken = jwt.verify(incomingRefreshToken, secret);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new apiError(401, "Refresh token has expired");
    }
    throw new apiError(401, "Invalid refresh token");
  }
  // Fetch user and explicitly include refreshToken in case schema uses select: false
  const user = await User.findById(decodedToken?._id).select("+refreshToken");
  if (!user) {
    throw new apiError(401, "Invalid refresh token");
  }

  // Block deactivated accounts from rotating sessions
  if (user.isActive === false) {
    throw new apiError(403, "Account is deactivated");
  }

  // Reject reused, rotated, or logged-out refresh tokens (constant-time comparison)
  const incomingHash = hashToken(incomingRefreshToken);
  const storedHash = String(user.refreshToken || "");
  const isTokenValid =
    storedHash.length === incomingHash.length &&
    crypto.timingSafeEqual(Buffer.from(storedHash), Buffer.from(incomingHash));

  if (!isTokenValid) {
    throw new apiError(401, "Refresh token has been revoked");
  }

  // Rotate both tokens and persist the new SHA-256 refreshToken hash in DB
  const { accessToken, refreshToken: newRefreshToken } =
    await generateAccessAndRefreshToken(user._id);

  const isProd = process.env.NODE_ENV === "production";
  const baseCookieOptions = {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, {
      ...baseCookieOptions,
      maxAge: 15 * 60 * 1000,
    })
    .cookie("refreshToken", newRefreshToken, {
      ...baseCookieOptions,
      path: "/api/v1/auth/refresh",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .json(
      new apiResponse(
        200,
        { accessToken, refreshToken: newRefreshToken },
        "Access token refreshed",
      ),
    );
});

// Forgot Password Controller
const forgotPassword = asyncHandler(async (req, res) => {
  const email = String(req.body?.email || "")
    .trim()
    .toLowerCase();

  if (!email) {
    return res.status(400).json(new apiResponse(400, {}, "Email is required"));
  }

  const genericMessage =
    "If an account with that email exists, a password reset link has been sent.";

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(200).json(new apiResponse(200, {}, genericMessage));
  }

  if (user.isActive === false) {
    return res.status(200).json(new apiResponse(200, {}, genericMessage));
  }

  const { unHashedToken, hashedToken, tokenExpiry } =
    user.generateTemporaryToken(PASSWORD_RESET_EXPIRY_MS);

  user.forgotPasswordToken = hashedToken;
  user.forgotPasswordExpiry = tokenExpiry;
  await user.save({ validateBeforeSave: false });

  const resetBaseUrl =
    process.env.RESET_PASSWORD_URL ||
    `${process.env.FRONTEND_URL || "http://localhost:3000"}/reset-password`;
  const resetUrl = `${resetBaseUrl}?token=${unHashedToken}&email=${encodeURIComponent(user.email)}`;

  const mailContent = passwordResetTemplate({
    recipientName: user.fullName || user.username || "User",
    resetUrl,
    expiryMinutes: 15,
  });

  try {
    await sendEmail({
      email: user.email,
      subject: mailContent.subject,
      text: mailContent.text,
      html: mailContent.html,
    });
  } catch (error) {
    // Roll back the unused reset token if mail delivery fails
    user.forgotPasswordToken = undefined;
    user.forgotPasswordExpiry = undefined;
    await user.save({ validateBeforeSave: false });

    throw new apiError(
      500,
      "Unable to send password reset email right now. Please try again later.",
    );
  }

  return res.status(200).json(new apiResponse(200, {}, genericMessage));
});

// Reset Password Controller
const resetPassword = asyncHandler(async (req, res) => {
  const rawToken = String(
    req.params?.token || req.body?.token || req.body?.resetToken || "",
  ).trim();
  const newPassword = String(req.body?.password || req.body?.newPassword || "");

  if (!rawToken || !newPassword) {
    return res
      .status(400)
      .json(new apiResponse(400, "Reset token and new password are required"));
  }

  if (newPassword.length < 8) {
    return res
      .status(401)
      .json(new apiResponse(401, {}, "Password must be at least 8 characters"));
  }

  const hashedToken = hashedToken(rawToken);

  const user = await User.findOne({
    forgotPasswordToken: hashedToken,
    forgotPasswordExpiry: { $gt: new Date() },
  }).select("+password +forgotPasswordToken +refreshToken");

  if (!user) {
    throw new apiError(402, "Invalid or expired reset token");
  }

  user.password = newPassword;
  user.forgotPasswordToken = undefined;
  user.forgotPasswordExpiry = undefined;
  user.refreshToken = null;

  await user.save();

  return res
    .status(200)
    .json(new apiResponse(200, {}, "Password reset successful"));
});

// Get Current User Controller
const getCurrentUser = asyncHandler(async (req, res) => {
  if (!req.user?._id) {
    return res
      .status(400)
      .json(new apiResponse(400, {}, "Unauthorized request"));
  }

  const user = await User.findById(req.user._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry",
  );

  if (!user) {
    throw new apiError(404, "User not found");
  }

  if (user.isActive === false) {
    throw new apiError(403, "Account is deactivated");
  }

  return res
    .status(200)
    .json(new apiResponse(200, { user }, "Current user fetched successfully"));
});

// Logout User Controller
const logoutUser = asyncHandler(async (req, res) => {
  if (!req.user?._id) {
    return res
      .status(401)
      .json(new apiResponse(401, {}, "Unauthorized request"));
  }

  await User.findByIdAndUpdate(req.user._id, {
    $set: { refreshToken: null },
  });

  const isProd = process.env.NODE_ENV === "production";
  const baseCookieOptions = {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
  };

  return res
    .status(200)
    .clearCookie("accessToken", baseCookieOptions)
    .clearCookie("refreshToken", {
      ...baseCookieOptions,
      path: "/api/v1/auth/refresh",
    })
    .json(new apiResponse(200, {}, "Logged out successfully"));
});

// Register Staff Controller (super_admin only)
const registerStaff = asyncHandler(async (req, res) => {
  const fullName = String(req.body?.fullName || "").trim();
  const email = String(req.body?.email || "")
    .trim()
    .toLowerCase();
  const password = String(req.body?.password || "");
  const role = String(req.body?.role || "").trim();
  const department = String(req.body?.department || "").trim();
  const programScope = Array.isArray(req.body?.programScope)
    ? req.body.programScope.map((p) => String(p).trim()).filter(Boolean)
    : [];

  if (!fullName || !email || !password || !role) {
    return res
      .status(400)
      .json(
        new apiResponse(
          400,
          {},
          "fullName, email, password, and role are required",
        ),
      );
  }

  if (!USER_ROLE_VALUES.includes(role)) {
    throw new apiError(400, "Invalid staff role");
  }

  const existedUser = await User.findOne({ email }).lean();
  if (existedUser) {
    return res
      .status(409)
      .json(new apiResponse(409, {}, "Staff email already exists"));
  }

  const staff = await User.create({
    fullName,
    email,
    password,
    role,
    department,
    programScope,
    isActive: true,
    isEmailVerified: false,
    ...(req.user?._id ? { createdBy: req.user._id } : {}),
  });

  const { unHashedToken, hashedToken, tokenExpiry } =
    staff.generateTemporaryToken(STAFF_ACTIVATION_EXPIRY_MS);

  staff.emailVerificationToken = hashedToken;
  staff.emailVerificationTokenExpiry = tokenExpiry;
  await staff.save({ validateBeforeSave: false });

  const baseVerifyUrl =
    process.env.VERIFY_EMAIL_URL || "http://localhost:3000/verify-email";
  const activationUrl = `${baseVerifyUrl}?token=${encodeURIComponent(unHashedToken)}&email=${encodeURIComponent(staff.email)}`;

  const mailContent = emailVerificationTemplate({
    username: staff.fullName,
    verificationUrl: activationUrl,
    expiryHours: 24,
  });

  await sendEmail({
    email: staff.email,
    subject: mailContent.subject,
    text: mailContent.text,
    html: mailContent.html,
  });

  const createdStaff = await User.findById(staff._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationTokenExpiry -forgotPasswordToken -forgotPasswordTokenExpiry",
  );

  return res.status(201).json(
    new apiResponse(
      201,
      {
        user: createdStaff,
        ...(process.env.NODE_ENV !== "production"
          ? { activationTokenDev: unHashedToken }
          : {}),
      },
      "Staff account created. Activation email sent.",
    ),
  );
});

export {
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
};
