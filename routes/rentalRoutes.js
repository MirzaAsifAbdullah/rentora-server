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
import verifyToken from "../middlewares/auth.js";
import verifyRole from "../middlewares/verifyRole.js";

const router = Router();

// Stripe checkout requires authenticated user (customer) context in practice; protect it.
router.post("/create-checkout-session", verifyToken, verifyRole("customer"), createCheckoutSession);

// Public success page can poll; keep public but token optional? Spec says protect private ops; success polling is fine public for now.
router.get("/checkout-session/:sessionId", verifyCheckoutSession);

router.get("/customer-rentals", verifyToken, verifyRole("customer"), getCustomerRentals);

router.get("/owner-rentals", verifyToken, verifyRole("owner"), getOwnerRentals);
router.patch("/owner-rentals/:id/status", verifyToken, verifyRole("owner"), changeOwnerRentalStatus);

router.get("/admin-rentals", verifyToken, verifyRole("admin"), getAllRentalsForAdmin);
router.patch("/admin-rentals/:id/status", verifyToken, verifyRole("admin"), changeRentalStatus);

export default router;
