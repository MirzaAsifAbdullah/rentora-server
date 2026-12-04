import { Router } from "express";
import { getOwnerStats } from "../controllers/ownerStatsController.js";
import verifyToken from "../middlewares/auth.js";
import verifyRole from "../middlewares/verifyRole.js";

const router = Router();

router.get("/owner-stats", verifyToken, verifyRole("owner"), getOwnerStats);

export default router;
