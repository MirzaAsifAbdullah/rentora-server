import { Router } from "express";
import { changeUserRole, getAllUsers } from "../controllers/userController.js";
import verifyToken from "../middlewares/auth.js";
import verifyRole from "../middlewares/verifyRole.js";

const router = Router();

router.get("/all-users", verifyToken, verifyRole("admin"), getAllUsers);

router.patch("/all-users/:id/role", verifyToken, verifyRole("admin"), changeUserRole);

export default router;
