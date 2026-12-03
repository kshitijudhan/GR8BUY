import { Router } from "express";
import {
  getWishlist,
  saveWishlist,
} from "../controllers/wishlist.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", requireAuth, getWishlist);
router.put("/", requireAuth, saveWishlist);

export default router;
