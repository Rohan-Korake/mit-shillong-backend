import { validationResult } from "express-validator";
import { apiError } from "../utils/apiError.js";

export const validate = (req, _res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return next(
    new apiError(400, errors[0]?.message || "Validation failed", errors),
  );
};
