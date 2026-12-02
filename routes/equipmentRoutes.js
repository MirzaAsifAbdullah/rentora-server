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

const router = Router();

router.get("/all-equipments", getAllEquipments);

router.get("/owner-equipments", getOwnerEquipments);

router.get("/all-equipments/:id", getEquipmentById);

router.get("/all-equipments/:id/availability", getEquipmentAvailability);

router.post("/all-equipments", addEquipment);

router.patch("/all-equipments/:id", updateEquipment);

router.delete("/all-equipments/:id", deleteEquipment);

router.get("/admin-equipments", getAllEquipmentsForAdmin);
router.patch("/admin-equipments/:id/status", changeEquipmentStatus);
router.patch("/admin-equipments/:id", updateEquipmentAsAdmin);
router.delete("/admin-equipments/:id", deleteEquipmentAsAdmin);

export default router;
