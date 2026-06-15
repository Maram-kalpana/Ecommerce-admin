// src/models/Product.js
import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: String,
    mainCategory: String,
    subCategory: String,
    childCategory: String,
    price: Number,
    offerPrice: Number,
    discount: Number,
    size: String,
    fabric: String,
    occasion: String,
    stock: Number,
    imageUrl: String,
    description: String,
    status: { type: String, default: "Active" },
    sales: { type: Number, default: 0 },
    sold: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);