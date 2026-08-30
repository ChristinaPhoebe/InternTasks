import { FilterQuery } from "mongoose";
import { Request, Response } from "express";
import { IProduct, Product } from "../models/Product.js";
import { asyncHandler } from "../utils/asyncHandler.js";

interface ProductBody {
  name?: string;
  description?: string;
  category?: string;
  price?: number;
  stock?: number;
  imageUrl?: string;
}

const positiveNumber = (value: number): boolean => Number.isFinite(value) && !Number.isNaN(value);

export const getProducts = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 8, 1), 100);
  const skip = (page - 1) * limit;

  const filter: FilterQuery<ProductBody> = {};
  if (typeof req.query.category === "string" && req.query.category) {
    filter.category = req.query.category;
  }
  if (typeof req.query.search === "string" && req.query.search) {
    filter.name = { $regex: req.query.search, $options: "i" };
  }

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.json({
    products,
    page,
    pages: Math.ceil(total / limit) || 1,
    total,
  });
});

export const getCategories = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await Product.distinct("category");
  res.json({ categories });
});

export const getProductById = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }
  res.json(product);
});

export const createProduct = asyncHandler(async (req: Request, res: Response) => {
  const { name, description, category, price, stock, imageUrl } = req.body as ProductBody;

  if (!name || !description || !category || !imageUrl) {
    res.status(400).json({ message: "Name, description, category and imageUrl are required" });
    return;
  }
  if (!positiveNumber(Number(price)) || Number(price) < 0) {
    res.status(400).json({ message: "A non-negative numeric price is required" });
    return;
  }
  if (!positiveNumber(Number(stock)) || Number(stock) < 0) {
    res.status(400).json({ message: "A non-negative numeric stock is required" });
    return;
  }

  const product = await Product.create({
    name,
    description,
    category,
    price: Number(price),
    stock: Number(stock),
    imageUrl,
  });
  res.status(201).json(product);
});

export const updateProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }

  const { name, description, category, price, stock, imageUrl } = req.body as ProductBody;
  const update: Partial<IProduct> = {};

  if (name !== undefined) update.name = name;
  if (description !== undefined) update.description = description;
  if (category !== undefined) update.category = category;
  if (imageUrl !== undefined) update.imageUrl = imageUrl;
  if (price !== undefined) {
    if (!positiveNumber(Number(price)) || Number(price) < 0) {
      res.status(400).json({ message: "A non-negative numeric price is required" });
      return;
    }
    update.price = Number(price);
  }
  if (stock !== undefined) {
    if (!positiveNumber(Number(stock)) || Number(stock) < 0) {
      res.status(400).json({ message: "A non-negative numeric stock is required" });
      return;
    }
    update.stock = Number(stock);
  }

  Object.assign(product, update);
  const updated = await product.save();
  res.json(updated);
});

export const deleteProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }
  await product.deleteOne();
  res.json({ message: "Product removed" });
});