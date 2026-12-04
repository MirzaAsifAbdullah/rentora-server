import { Router } from "express";
import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} from "../controllers/wishlistController.js";
import verifyToken from "../middlewares/auth.js";
import verifyRole from "../middlewares/verifyRole.js";

const router = Router();

router.post("/wishlist", verifyToken, verifyRole("customer"), addToWishlist);

router.get("/wishlist/:email", verifyToken, verifyRole("customer"), getWishlist);

router.delete("/wishlist/:id", verifyToken, verifyRole("customer"), removeFromWishlist);

export default router;
