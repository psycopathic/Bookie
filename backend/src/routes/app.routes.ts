import { Router } from "express";
import { getHealth, getWelcome } from "../controllers/app.controller.js";
import { asyncHandler } from "../utils/AsyncHandler.js";

const router = Router();

router.get("/", getWelcome);
router.get("/health", asyncHandler(getHealth));

export default router;
