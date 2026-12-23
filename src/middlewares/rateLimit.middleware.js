import rateLimit from "express-rate-limit";
import { apiResponse } from "../utils/api-response.js";

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return res
      .status(429)
      .json(
        new apiResponse(
          429,
          {},
          "Too many login attempts. Please try again in 15 minutes.",
        ),
      );
  },
});
