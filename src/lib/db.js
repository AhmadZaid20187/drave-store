import mongoose from "mongoose";

const cached =
  globalThis.mongooseCache || (globalThis.mongooseCache = { promise: null });

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is missing in .env.local");
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri).catch((error) => {
      cached.promise = null;
      throw error;
    });
  }

  return cached.promise;
}