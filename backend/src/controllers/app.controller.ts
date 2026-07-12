import type { Request, Response } from "express";
import { ApiResponse } from "../utils/ApiResponse.js";
import { getHealthStatus, getWelcomeMessage } from "../services/app.service.js";

export const getWelcome = (req: Request, res: Response) => {
  const data = getWelcomeMessage();

  res.status(200).json(new ApiResponse(200, data));
};

export const getHealth = async (req: Request, res: Response) => {
  const data = await getHealthStatus();

  res.status(200).json(new ApiResponse(200, data));
};
