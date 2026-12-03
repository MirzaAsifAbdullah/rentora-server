import { Router } from "express";
import {
  createCheckoutSession,
  verifyCheckoutSession,
} from "../controllers/rentalController.js";
import {
  changeRentalStatus,
  getAllRentalsForAdmin,
} from "../controllers/adminRentalController.js";
import { getOwnerRentals, changeOwnerRentalStatus } from "../controllers/ownerRentalController.js";
import { getCustomerRentals } from "../controllers/customerRentalController.js";

const router = Router();

router.post("/create-checkout-session", createCheckoutSession);

router.get("/checkout-session/:sessionId", verifyCheckoutSession);

router.get("/customer-rentals", getCustomerRentals);

router.get("/owner-rentals", getOwnerRentals);
router.patch("/owner-rentals/:id/status", changeOwnerRentalStatus);

router.get("/admin-rentals", getAllRentalsForAdmin);
router.patch("/admin-rentals/:id/status", changeRentalStatus);

export default router;
