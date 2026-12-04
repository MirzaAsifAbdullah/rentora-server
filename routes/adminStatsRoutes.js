import { Router } from "express";
import { getAdminStats } from "../controllers/adminStatsController.js";
import verifyToken from "../middlewares/auth.js";
import verifyRole from "../middlewares/verifyRole.js";

const router = Router();

router.get("/admin-stats", verifyToken, verifyRole("admin"), getAdminStats);

export default router;
