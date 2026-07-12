import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import logger from "../utils/logger.js";

export const getWelcomeMessage = () => {
  logger.debug("Preparing welcome response");

  return { message: "Hello World!" };
};

export const getHealthStatus = async () => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    logger.debug("Database health check succeeded");

    return { status: "ok" };
  } catch (error) {
    logger.error(error instanceof Error ? error : new Error("Database health check failed"));
    throw new ApiError(503, "Database health check failed");
  }
};
