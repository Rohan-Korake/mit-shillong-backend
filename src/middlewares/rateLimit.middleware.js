import rateLimit from "express-rate-limit";
import { apiResponse } from "../utils/api-response.js";

function createLimiter({
  windowMs,
  max,
  message,
  skipSuccessfulRequests = false,
}) {
  return rateLimit({
    windowMs,
    max,
    skipSuccessfulRequests,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) =>
      res.status(429).json(new apiResponse(429, {}, message)),
  });
}

// Login Limiter
export const loginLimiter = createLimiter({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 5,
  skipSuccessfulRequests: true, // only count failed attempts against the cap
  message: "Too many login attempts. Please try again in 15 minutes.",
});

// Email Action Limiter
export const emailActionLimiter = createLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: "Too many requests. Please try again in an hour.",
});

// Auth Action Limiter
export const authActionLimiter = createLimiter({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 10,
  message: "Too many authentication requests. Please try again shortly.",
});

// Generous read limiter for list, search, history, and follow-up views
export const leadReadLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 120,
  message: "Too many lead read requests. Please slow down.",
});

// Tighter write limiter for create, update, delete, and stage mutations
export const leadWriteLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: "Too many lead update requests. Please try again shortly.",
});
