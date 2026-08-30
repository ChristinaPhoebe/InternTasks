import { Request, Response } from "express";
import { User } from "../models/User.js";
import { generateToken } from "../utils/generateToken.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const publicUser = (user: {
  _id: unknown;
  name: string;
  email: string;
  role: string;
}) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400).json({ message: "Name, email and password are required" });
    return;
  }

  if (String(password).length < 6) {
    res.status(400).json({ message: "Password must be at least 6 characters" });
    return;
  }

  const existing = await User.findOne({ email: String(email).toLowerCase() });
  if (existing) {
    res.status(400).json({ message: "An account with this email already exists" });
    return;
  }

  const user = await User.create({ name, email, password });
  res.status(201).json({
    token: generateToken(user._id.toString()),
    user: publicUser(user),
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: "Email and password are required" });
    return;
  }

  const user = await User.findOne({ email: String(email).toLowerCase() });
  if (!user || !(await user.matchPassword(String(password)))) {
    res.status(401).json({ message: "Invalid email or password" });
    return;
  }

  res.json({
    token: generateToken(user._id.toString()),
    user: publicUser(user),
  });
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  res.json(publicUser(req.user!));
});