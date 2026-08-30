import { NextFunction, Request, Response } from "express";

export const notFound = (req: Request, res: Response) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  const mongoErr = err as { name?: string; code?: number; statusCode?: number };
  const status = mongoErr.statusCode || (mongoErr.name === "ValidationError" ? 400 : 500);

  if (mongoErr.code === 11000) {
    res.status(400).json({
      message: "Duplicate value entered. Please use a different value.",
    });
    return;
  }

  res.status(status).json({
    message:
      status === 500 ? "Something went wrong on the server" : err.message || "Something went wrong",
    ...(process.env.NODE_ENV !== "production" && status === 500 ? { stack: err.stack } : {}),
  });
};
