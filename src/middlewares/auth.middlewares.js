import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { apiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";

function extractBearerToken(req) {
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export const verifyJWT = asyncHandler(async (req, res, next) => {
  const secret = process.env.ACCESS_TOKEN_SECRET;
  if (!secret) {
    throw new apiError(500, "Access token secret is not configured");
  }

  const token = req.cookies?.accessToken || extractBearerToken(req);
  if (!token) {
    throw new apiError(401, "Unauthorized Request");
  }

  let decodedToken;
  try {
    decodedToken = jwt.verify(token, secret);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new apiError(401, "Access token expired");
    }
    throw new apiError(401, "Invalid Access Token");
  }

  if (decodedToken?.tokenType === "refresh") {
    throw new apiError(401, "Invalid Access Token");
  }

  const user = await User.findById(decodedToken?._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry",
  );

  if (!user) {
    throw new apiError(401, "Invalid Access Token");
  }

  if (user.isActive === false) {
    throw new apiError(403, "Account is deactivated");
  }

  req.user = user;
  return next();
});
