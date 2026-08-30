import mongoose from "mongoose";

export const connectDB = async (uri?: string): Promise<void> => {
  const mongoURI = uri || process.env.MONGO_URI || "mongodb://127.0.0.1:27017/blog-platform";
  try {
    const conn = await mongoose.connect(mongoURI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection error:", (error as Error).message);
    process.exit(1);
  }
};
