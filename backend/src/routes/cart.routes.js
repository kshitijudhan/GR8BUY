import { Router } from "express";
import { getCart, saveCart } from "../controllers/cart.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", requireAuth, getCart);

router.put("/", requireAuth, saveCart);

export default router;
