import { Router } from "express";
import {
  addComment,
  deleteComment,
  getComments,
  updateComment,
} from "../controllers/commentController.js";
import { protect } from "../middleware/auth.js";

// Mounted at /api/posts/:id/comments
const router = Router({ mergeParams: true });

router.get("/", getComments);
router.post("/", protect, addComment);
router.put("/:commentId", protect, updateComment);
router.delete("/:commentId", protect, deleteComment);

export default router;
