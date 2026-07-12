import type { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import logger from "../utils/logger.js";
import { verifyToken } from "../utils/token.js";

const protectRoute = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authorization = req.header("Authorization");

    if (!authorization?.startsWith("Bearer ")) {
      throw new ApiError(401, "No authentication token, access denied");
    }

    const token = authorization.replace("Bearer ", "");
    const decoded = verifyToken(token);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        username: true,
        email: true,
        profileImage: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new ApiError(401, "Token is not valid");
    }

    req.user = user;
    next();
  } catch (error) {
    logger.warn(error instanceof Error ? error.message : "Authentication failed");
    next(error instanceof ApiError ? error : new ApiError(401, "Token is not valid"));
  }
};

export default protectRoute;
