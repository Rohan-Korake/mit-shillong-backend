import crypto from "crypto";
import { User } from "../models/user.model.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendEmail } from "../services/email.service.js";
import emailVerificationTemplate from "../utils/templates/emailVerification.js";

const EMAIL_VERIFICATION_EXPIRY_MS = 24 * 60 * 60 * 1000;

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

// Register a new user and send a 24-hour email verification link
const registerUser = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();
  const username = String(req.body.username || "")
    .trim()
    .toLowerCase();
  const password = String(req.body.password || "");

  if (!email || !username || !password) {
    throw new apiError(400, "Email, username, and password are required");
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

export { generateAccessAndRefreshToken, registerUser };
