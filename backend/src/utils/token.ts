import jwt from "jsonwebtoken";
import { ApiError } from "./ApiError.js";

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new ApiError(500, "JWT secret is not configured");
  }

  return secret;
};

export const generateToken = (userId: string) => {
  return jwt.sign({ userId }, getJwtSecret(), { expiresIn: "15d" });
};

export const verifyToken = (token: string) => {
  const decoded = jwt.verify(token, getJwtSecret());

  if (typeof decoded !== "object" || !("userId" in decoded) || typeof decoded.userId !== "string") {
    throw new ApiError(401, "Token is not valid");
  }

  return decoded;
};
