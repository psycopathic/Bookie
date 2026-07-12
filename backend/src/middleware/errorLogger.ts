import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/ApiError.js";
import logger from "../utils/logger.js";

const errorLogger = (
  error: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const apiError =
    error instanceof ApiError ? error : new ApiError(500, error.message || "Internal server error");

  logger.error(`${req.method} ${req.originalUrl} ${apiError.statusCode} ${apiError.message}`);

  res.status(apiError.statusCode).json({
    success: false,
    message: apiError.message,
    errors: apiError.errors,
  });
};

export default errorLogger;
