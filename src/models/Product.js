import mongoose from "mongoose";
import { CATEGORIES, SIZES } from "@/lib/constants";

const colorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    hex: { type: String, required: true },
  },
  { _id: false }
);

const variantSchema = new mongoose.Schema(
  {
    size: { type: String, enum: SIZES, required: true },
    color: { type: String, required: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, enum: CATEGORIES, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    images: {
      type: [String],
      validate: [(list) => list.length > 0, "Add at least one image"],
    },
    colors: {
      type: [colorSchema],
      validate: [(list) => list.length > 0, "Add at least one color"],
    },
    variants: {
      type: [variantSchema],
      validate: [(list) => list.length > 0, "Add at least one variant"],
    },
    isBestseller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.Product ||
  mongoose.model("Product", productSchema);