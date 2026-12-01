import { Router } from "express";
import { getOwnerStats } from "../controllers/ownerStatsController.js";

const router = Router();

router.get("/owner-stats", getOwnerStats);

export default router;
