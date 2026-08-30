import { FilterQuery, Types } from "mongoose";
import { Request, Response } from "express";
import { Post } from "../models/Post.js";
import { Comment } from "../models/Comment.js";
import { asyncHandler } from "../utils/asyncHandler.js";

interface PostBody {
  title?: string;
  content?: string;
  tags?: string[];
  category?: string;
}

const validObjectId = (id: string): boolean => Types.ObjectId.isValid(id);

export const getPosts = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 5, 1), 100);
  const skip = (page - 1) * limit;

  const filter: FilterQuery<PostBody> = {};
  if (typeof req.query.category === "string" && req.query.category) {
    filter.category = req.query.category;
  }
  if (typeof req.query.search === "string" && req.query.search) {
    filter.$or = [
      { title: { $regex: req.query.search, $options: "i" } },
      { content: { $regex: req.query.search, $options: "i" } },
    ];
  }

  const total = await Post.countDocuments(filter);
  const posts = await Post.find(filter)
    .populate("author", "name email")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.json({
    posts,
    page,
    pages: Math.ceil(total / limit) || 1,
    total,
  });
});

export const getCategories = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await Post.distinct("category");
  res.json({ categories: categories.filter(Boolean) });
});

export const getPostById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!validObjectId(id)) {
    res.status(400).json({ message: "Invalid post id" });
    return;
  }

  const post = await Post.findById(id).populate("author", "name email");
  if (!post) {
    res.status(404).json({ message: "Post not found" });
    return;
  }
  res.json(post);
});

export const createPost = asyncHandler(async (req: Request, res: Response) => {
  const { title, content, tags, category } = req.body as PostBody;

  if (!title || !content) {
    res.status(400).json({ message: "Title and content are required" });
    return;
  }

  const post = await Post.create({
    title,
    content,
    author: req.user!._id,
    tags: Array.isArray(tags) ? tags : [],
    category: typeof category === "string" ? category : "",
  });

  const populated = await post.populate("author", "name email");
  res.status(201).json(populated);
});

export const updatePost = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!validObjectId(id)) {
    res.status(400).json({ message: "Invalid post id" });
    return;
  }

  const post = await Post.findById(id);
  if (!post) {
    res.status(404).json({ message: "Post not found" });
    return;
  }
  if (post.author.toString() !== req.user!._id.toString()) {
    res.status(403).json({ message: "You can only edit your own posts" });
    return;
  }

  const { title, content, tags, category } = req.body as PostBody;
  if (title !== undefined) post.title = title;
  if (content !== undefined) post.content = content;
  if (tags !== undefined) post.tags = Array.isArray(tags) ? tags : [];
  if (category !== undefined) post.category = typeof category === "string" ? category : "";

  const updated = await post.save();
  const populated = await updated.populate("author", "name email");
  res.json(populated);
});

export const deletePost = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!validObjectId(id)) {
    res.status(400).json({ message: "Invalid post id" });
    return;
  }

  const post = await Post.findById(id);
  if (!post) {
    res.status(404).json({ message: "Post not found" });
    return;
  }
  if (post.author.toString() !== req.user!._id.toString()) {
    res.status(403).json({ message: "You can only delete your own posts" });
    return;
  }

  await Comment.deleteMany({ post: post._id });
  await post.deleteOne();
  res.json({ message: "Post removed" });
});
