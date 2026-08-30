import { Router } from "express";
import {
  createPost,
  deletePost,
  getCategories,
  getPostById,
  getPosts,
  updatePost,
} from "../controllers/postController.js";
import { protect } from "../middleware/auth.js";
import commentRoutes from "./commentRoutes.js";

const router = Router();

router.get("/", getPosts);
router.get("/categories", getCategories);
router.get("/:id", getPostById);

router.post("/", protect, createPost);
router.put("/:id", protect, updatePost);
router.delete("/:id", protect, deletePost);

router.use("/:id/comments", commentRoutes);

export default router;
