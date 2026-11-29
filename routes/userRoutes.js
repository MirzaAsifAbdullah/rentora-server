import { Router } from "express";
import { changeUserRole, getAllUsers } from "../controllers/userController.js";

const router = Router();

// LIST ALL USERS (admin)
router.get("/all-users", getAllUsers);

// CHANGE ONE USER'S ROLE (admin)
router.patch("/all-users/:id/role", changeUserRole);

export default router;
