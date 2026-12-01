import { Router } from "express";
import {
  createCheckoutSession,
  verifyCheckoutSession,
} from "../controllers/rentalController.js";
import {
  changeRentalStatus,
  getAllRentalsForAdmin,
} from "../controllers/adminRentalController.js";

const router = Router();

router.post("/create-checkout-session", createCheckoutSession);

router.get("/checkout-session/:sessionId", verifyCheckoutSession);

router.get("/admin-rentals", getAllRentalsForAdmin);
router.patch("/admin-rentals/:id/status", changeRentalStatus);

export default router;
