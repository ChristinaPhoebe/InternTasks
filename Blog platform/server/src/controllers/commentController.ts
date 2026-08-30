import { Types } from "mongoose";
import { Request, Response } from "express";
import { Post } from "../models/Post.js";
import { Comment } from "../models/Comment.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const validObjectId = (id: string): boolean => Types.ObjectId.isValid(id);

export const addComment = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { content } = req.body;

  if (!validObjectId(id)) {
    res.status(400).json({ message: "Invalid post id" });
    return;
  }
  if (!content || !String(content).trim()) {
    res.status(400).json({ message: "Comment content is required" });
    return;
  }

  const post = await Post.findById(id);
  if (!post) {
    res.status(404).json({ message: "Post not found" });
    return;
  }

  const comment = await Comment.create({
    post: id,
    author: req.user!._id,
    content: String(content).trim(),
  });

  const populated = await comment.populate("author", "name email");
  res.status(201).json(populated);
});

export const getComments = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!validObjectId(id)) {
    res.status(400).json({ message: "Invalid post id" });
    return;
  }

  const order: "asc" | "desc" = req.query.order === "asc" ? "asc" : "desc";

  const comments = await Comment.find({ post: id })
    .populate("author", "name email")
    .sort({ createdAt: order });

  res.json({ comments });
});

export const updateComment = asyncHandler(async (req: Request, res: Response) => {
  const { id, commentId } = req.params;
  const { content } = req.body;

  if (!validObjectId(id) || !validObjectId(commentId)) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  if (!content || !String(content).trim()) {
    res.status(400).json({ message: "Comment content is required" });
    return;
  }

  const comment = await Comment.findById(commentId);
  if (!comment || comment.post.toString() !== id) {
    res.status(404).json({ message: "Comment not found" });
    return;
  }
  if (comment.author.toString() !== req.user!._id.toString()) {
    res.status(403).json({ message: "You can only edit your own comments" });
    return;
  }

  comment.content = String(content).trim();
  const updated = await comment.save();
  const populated = await updated.populate("author", "name email");
  res.json(populated);
});

export const deleteComment = asyncHandler(async (req: Request, res: Response) => {
  const { id, commentId } = req.params;

  if (!validObjectId(id) || !validObjectId(commentId)) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }

  const comment = await Comment.findById(commentId);
  if (!comment || comment.post.toString() !== id) {
    res.status(404).json({ message: "Comment not found" });
    return;
  }
  if (comment.author.toString() !== req.user!._id.toString()) {
    res.status(403).json({ message: "You can only delete your own comments" });
    return;
  }

  await comment.deleteOne();
  res.json({ message: "Comment removed" });
});
