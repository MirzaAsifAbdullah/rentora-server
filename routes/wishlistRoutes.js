import { Router } from "express";
import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} from "../controllers/wishlistController.js";

const router = Router();

router.post("/wishlist", addToWishlist);

router.get("/wishlist/:email", getWishlist);

router.delete("/wishlist/:id", removeFromWishlist);

export default router;
