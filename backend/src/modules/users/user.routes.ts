import { Router } from "express";
import { asyncHandler } from "../../utils/AsyncHandler.js";
import { login, register } from "./user.controller.js";

const router = Router();

router.post("/register", asyncHandler(register));
router.post("/login", asyncHandler(login));

export default router;
