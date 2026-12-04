import { Router } from "express";
import {
  addEquipment,
  changeEquipmentStatus,
  deleteEquipment,
  deleteEquipmentAsAdmin,
  getAllEquipments,
  getAllEquipmentsForAdmin,
  getEquipmentAvailability,
  getEquipmentById,
  getOwnerEquipments,
  updateEquipment,
  updateEquipmentAsAdmin,
} from "../controllers/equipmentController.js";
import verifyToken from "../middlewares/auth.js";
import verifyRole from "../middlewares/verifyRole.js";

const router = Router();

router.get("/all-equipments", getAllEquipments);

router.get("/owner-equipments", verifyToken, verifyRole("owner"), getOwnerEquipments);

router.get("/all-equipments/:id", verifyToken, getEquipmentById);

router.get("/all-equipments/:id/availability", getEquipmentAvailability);

router.post("/all-equipments", verifyToken, verifyRole("owner"), addEquipment);

router.patch("/all-equipments/:id", verifyToken, verifyRole("owner"), updateEquipment);

router.delete("/all-equipments/:id", verifyToken, verifyRole("owner"), deleteEquipment);

router.get("/admin-equipments", verifyToken, verifyRole("admin"), getAllEquipmentsForAdmin);
router.patch("/admin-equipments/:id/status", verifyToken, verifyRole("admin"), changeEquipmentStatus);
router.patch("/admin-equipments/:id", verifyToken, verifyRole("admin"), updateEquipmentAsAdmin);
router.delete("/admin-equipments/:id", verifyToken, verifyRole("admin"), deleteEquipmentAsAdmin);

export default router;
