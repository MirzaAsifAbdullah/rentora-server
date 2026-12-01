import { Router } from "express";
import { searchEquipments } from "../controllers/searchController.js";

const router = Router();

router.get("/equipment-search", searchEquipments);

export default router;
