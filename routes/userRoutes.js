import { Router } from "express";
import { changeUserRole, getAllUsers } from "../controllers/userController.js";

const router = Router();

router.get("/all-users", getAllUsers);

router.patch("/all-users/:id/role", changeUserRole);

export default router;
