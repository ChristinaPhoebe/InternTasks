import { Request, Response } from "express";
import { Cart, ICart } from "../models/Cart.js";
import { IProduct, Product } from "../models/Product.js";
import { IOrder, Order, ORDER_STATUSES, OrderStatus } from "../models/Order.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  const {
    fullName,
    address,
    city,
    postalCode,
    country,
    paymentMethod = "card",
  } = req.body;

  if (!fullName || !address || !city || !postalCode || !country) {
    res
      .status(400)
      .json({ message: "All shipping address fields are required" });
    return;
  }
  if (!["card", "cash_on_delivery"].includes(paymentMethod)) {
    res.status(400).json({ message: "Invalid payment method" });
    return;
  }

  const cart: ICart | null = await Cart.findOne({ user: req.user!._id }).populate(
    "items.product"
  );
  if (!cart || cart.items.length === 0) {
    res.status(400).json({ message: "Your cart is empty" });
    return;
  }

  const items = cart.items.map((item) => {
    const product = item.product as unknown as IProduct;
    return {
      product: product._id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      imageUrl: product.imageUrl,
    };
  });

  const totalAmount = items.reduce((sum, it) => sum + it.price * it.quantity, 0);

  await Promise.all(
    items.map((it) =>
      Product.updateOne({ _id: it.product }, { $inc: { stock: -it.quantity } })
    )
  );

  const order = await Order.create({
    user: req.user!._id,
    items,
    totalAmount,
    shippingAddress: { fullName, address, city, postalCode, country },
    paymentMethod,
    status: "pending",
  });

  await Cart.deleteOne({ user: req.user!._id });

  res.status(201).json(order);
});

export const getMyOrders = asyncHandler(async (req: Request, res: Response) => {
  const orders = await Order.find({ user: req.user!._id }).sort({ createdAt: -1 });
  res.json({ orders });
});

export const getOrderById = asyncHandler(async (req: Request, res: Response) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "name email"
  );
  if (!order) {
    res.status(404).json({ message: "Order not found" });
    return;
  }
  const orderUser = order.user as unknown as { _id: IOrder["_id"] };
  if (
    req.user!.role !== "admin" &&
    orderUser._id.toString() !== req.user!._id.toString()
  ) {
    res.status(403).json({ message: "Not authorized to view this order" });
    return;
  }
  res.json(order);
});

export const getAllOrders = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
  const skip = (page - 1) * limit;

  const filter: { status?: OrderStatus } = {};
  if (
    typeof req.query.status === "string" &&
    req.query.status &&
    (ORDER_STATUSES as string[]).includes(req.query.status)
  ) {
    filter.status = req.query.status as OrderStatus;
  }

  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.json({
    orders,
    page,
    pages: Math.ceil(total / limit) || 1,
    total,
  });
});

export const updateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
  const { status } = req.body;
  if (!status || !(ORDER_STATUSES as string[]).includes(status)) {
    res
      .status(400)
      .json({ message: `Status must be one of: ${ORDER_STATUSES.join(", ")}` });
    return;
  }

  const order: IOrder | null = await Order.findById(req.params.id);
  if (!order) {
    res.status(404).json({ message: "Order not found" });
    return;
  }

  order.status = status;
  await order.save();
  res.json(order);
});