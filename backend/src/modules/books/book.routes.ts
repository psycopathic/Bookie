import { Router } from "express";
import protectRoute from "../../middleware/auth.middleware.js";
import { asyncHandler } from "../../utils/AsyncHandler.js";
import { create, list, listMine, remove } from "./book.controller.js";

const router = Router();

router.post("/", protectRoute, asyncHandler(create));
router.get("/", protectRoute, asyncHandler(list));
router.get("/user", protectRoute, asyncHandler(listMine));
router.delete("/:id", protectRoute, asyncHandler(remove));

export default router;
