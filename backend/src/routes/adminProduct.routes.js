import { Router } from "express";
import {
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/adminProduct.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/admin.middleware.js";

const router = Router();

router.post("/", requireAuth, requireAdmin, createProduct);

router.patch("/:id", requireAuth, requireAdmin, updateProduct);

router.delete("/:id", requireAuth, requireAdmin, deleteProduct);

export default router;
