import { Request, Response } from "express";
import { Cart, ICart } from "../models/Cart.js";
import { Product } from "../models/Product.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const populateCart = () => ({
  path: "items.product",
  select: "name price imageUrl stock category",
});

const sendCart = (cart: ICart | null, res: Response) => {
  res.json(
    cart ?? {
      items: [],
      totalQuantity: 0,
      subtotal: 0,
    }
  );
};

const totals = (items: { quantity: number; product: { price: number } }[]) => {
  const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.quantity * i.product.price, 0);
  return { totalQuantity, subtotal };
};

export const getCart = asyncHandler(async (req: Request, res: Response) => {
  const cart = await Cart.findOne({ user: req.user!._id }).populate(populateCart());
  if (!cart || cart.items.length === 0) {
    sendCart(null, res);
    return;
  }
  const items = cart.items as unknown as {
    quantity: number;
    product: { _id: unknown; name: string; price: number; imageUrl: string; stock: number; category: string };
  }[];
  res.json({
    items,
    ...totals(items),
  });
});

export const addItem = asyncHandler(async (req: Request, res: Response) => {
  const { productId, quantity = 1 } = req.body;

  if (!productId) {
    res.status(400).json({ message: "productId is required" });
    return;
  }
  const qty = Number(quantity);
  if (!Number.isFinite(qty) || qty < 1) {
    res.status(400).json({ message: "Quantity must be at least 1" });
    return;
  }

  const product = await Product.findById(productId);
  if (!product) {
    res.status(400).json({ message: "Product not found" });
    return;
  }

  let cart = await Cart.findOne({ user: req.user!._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user!._id, items: [] });
  }

  const existing = cart.items.find((i) => i.product.equals(productId));
  if (existing) {
    const newQty = existing.quantity + qty;
    if (newQty > product.stock) {
      res.status(400).json({ message: `Only ${product.stock} in stock` });
      return;
    }
    existing.quantity = newQty;
  } else {
    if (qty > product.stock) {
      res.status(400).json({ message: `Only ${product.stock} in stock` });
      return;
    }
    cart.items.push({ product: product._id, quantity: qty });
  }

  await cart.save();
  const populated = await cart.populate(populateCart());
  const items = populated.items as unknown as {
    quantity: number;
    product: { _id: unknown; name: string; price: number; imageUrl: string; stock: number; category: string };
  }[];
  res.status(201).json({ items, ...totals(items) });
});

export const updateItem = asyncHandler(async (req: Request, res: Response) => {
  const { productId } = req.params;
  const quantity = Number(req.body.quantity);

  if (!Number.isFinite(quantity) || quantity < 1) {
    res.status(400).json({ message: "Quantity must be at least 1" });
    return;
  }

  const cart = await Cart.findOne({ user: req.user!._id });
  if (!cart) {
    res.status(404).json({ message: "Cart is empty" });
    return;
  }

  const item = cart.items.find((i) => i.product.equals(productId));
  if (!item) {
    res.status(404).json({ message: "Item not found in cart" });
    return;
  }

  const product = await Product.findById(productId);
  if (product && quantity > product.stock) {
    res.status(400).json({ message: `Only ${product.stock} in stock` });
    return;
  }

  item.quantity = quantity;
  await cart.save();
  const populated = await cart.populate(populateCart());
  const items = populated.items as unknown as {
    quantity: number;
    product: { _id: unknown; name: string; price: number; imageUrl: string; stock: number; category: string };
  }[];
  res.json({ items, ...totals(items) });
});

export const removeItem = asyncHandler(async (req: Request, res: Response) => {
  const { productId } = req.params;
  const cart = await Cart.findOne({ user: req.user!._id });
  if (!cart) {
    res.status(404).json({ message: "Cart is empty" });
    return;
  }

  cart.items = cart.items.filter((i) => !i.product.equals(productId));
  await cart.save();
  const populated = await cart.populate(populateCart());
  const items = populated.items as unknown as {
    quantity: number;
    product: { _id: unknown; name: string; price: number; imageUrl: string; stock: number; category: string };
  }[];
  res.json({ items, ...totals(items) });
});

export const clearCart = asyncHandler(async (req: Request, res: Response) => {
  await Cart.deleteOne({ user: req.user!._id });
  res.json({ message: "Cart cleared" });
});