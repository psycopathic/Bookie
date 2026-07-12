import type { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { loginUser, registerUser } from "./user.service.js";

export const register = async (req: Request, res: Response) => {
  const data = await registerUser(req.body);

  res.status(201).json(new ApiResponse(201, data, "User registered successfully"));
};

export const login = async (req: Request, res: Response) => {
  const data = await loginUser(req.body);

  res.status(200).json(new ApiResponse(200, data, "User logged in successfully"));
};
