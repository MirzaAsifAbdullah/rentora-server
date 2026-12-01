import { Router } from "express";
import { getAdminStats } from "../controllers/adminStatsController.js";

const router = Router();

router.get("/admin-stats", getAdminStats);

export default router;
