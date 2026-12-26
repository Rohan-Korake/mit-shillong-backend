import { body, param, query, oneOf } from "express-validator";
import { USER_ROLE_VALUES } from "../config/contant.js";

const emailField = (field = "email") =>
  body(field)
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Email is invalid")
    .normalizeEmail();

const strongPasswordField = (field = "password", label = "Password") =>
  body(field)
    .isString()
    .withMessage(`${label} must be a string`)
    .isLength({ min: 8 })
    .withMessage(`${label} must be at least 8 characters`);

export const registerValidator = () => [
  body("fullName")
    .trim()
    .notEmpty()
    .withMessage("fullName is required")
    .isLength({ min: 2, max: 120 })
    .withMessage("fullName must be between 2 and 120 characters"),
  emailField("email"),
  strongPasswordField("password", "Password"),
  body("role")
    .not()
    .exists()
    .withMessage("role cannot be set during public registration"),
];

// Login Validator
export const loginValidator = () => [
  emailField("email"),
  body("password").isString().notEmpty().withMessage("Password is required"),
];

// Refresh Token Validator
export const refreshTokenValidator = () => [
  oneOf(
    [
      body("refreshToken").isString().trim().notEmpty(),
      body().custom((_value, { req }) => Boolean(req.cookies?.refreshToken)),
    ],
    { message: "Refresh token is required" },
  ),
];

// Verify Email Validator
export const verifyEmailValidator = () => [
  oneOf(
    [
      query("token").isString().trim().notEmpty(),
      body("token").isString().trim().notEmpty(),
      param("token").isString().trim().notEmpty(),
    ],
    { message: "Verification token is required" },
  ),
];

// Resend Email Validator
export const resendEmailValidator = () => [emailField("email")];

// Forgot Password Validator
export const forgotPasswordValidator = () => [emailField("email")];

// Reset Password Validator
export const resetPasswordValidator = () => [
  oneOf(
    [
      param("token").isString().trim().notEmpty(),
      body("token").isString().trim().notEmpty(),
    ],
    { message: "Reset token is required" },
  ),
  strongPasswordField("newPassword", "New password"),
];

// Register Staff Validator
export const registerStaffValidator = () => [
  body("fullName")
    .trim()
    .notEmpty()
    .withMessage("fullName is required")
    .isLength({ max: 120 })
    .withMessage("fullName must be 120 characters or fewer"),
  emailField("email"),
  strongPasswordField("password", "Password"),
  body("role")
    .trim()
    .notEmpty()
    .withMessage("role is required")
    .isIn(USER_ROLE_VALUES)
    .withMessage("Invalid staff role"),
  body("department")
    .optional({ nullable: true })
    .trim()
    .isString()
    .isLength({ max: 100 }),
  body("programScope")
    .optional()
    .isArray()
    .withMessage("programScope must be an array"),
  body("programScope.*").optional().trim().isString().notEmpty(),
  body("createdBy")
    .not()
    .exists()
    .withMessage("createdBy cannot be supplied by client"),
];
