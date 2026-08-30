import { Router } from "express";
import {
  addItem,
  clearCart,
  getCart,
  removeItem,
  updateItem,
} from "../controllers/cartController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.use(protect);

router.get("/", getCart);
router.post("/", addItem);
router.put("/:productId", updateItem);
router.delete("/:productId", removeItem);
router.delete("/", clearCart);

export default router;