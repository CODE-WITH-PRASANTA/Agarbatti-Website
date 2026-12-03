const mongoose = require("mongoose");

const toSlug = (text) =>
  String(text || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Product title is required"],
      trim: true,
      maxlength: [120, "Product title cannot exceed 120 characters"],
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      index: true,
    },
    subtitle: {
      type: String,
      trim: true,
      default: "",
      maxlength: [160, "Subtitle cannot exceed 160 characters"],
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0.01, "Price must be greater than 0"],
    },
    discount: {
      type: Number,
      default: 0,
      min: [0, "Discount cannot be negative"],
      max: [100, "Discount cannot exceed 100"],
    },
    minOrderQuantity: {
      type: Number,
      required: [true, "Minimum order quantity is required"],
      min: [1, "Minimum order quantity must be at least 1"],
      default: 1,
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "Stock cannot be negative"],
    },
    fragrance: {
      type: String,
      trim: true,
      default: "",
      maxlength: [80, "Fragrance cannot exceed 80 characters"],
    },
    sticks: {
      type: String,
      trim: true,
      default: "",
      maxlength: [80, "Total sticks cannot exceed 80 characters"],
    },
    duration: {
      type: String,
      trim: true,
      default: "",
      maxlength: [80, "Burning time cannot exceed 80 characters"],
    },
    madeIn: {
      type: String,
      trim: true,
      default: "Bhubaneswar, Odisha",
      maxlength: [100, "Made in cannot exceed 100 characters"],
    },
    howToUse: {
      type: String,
      trim: true,
      default: "",
    },
    shippingPolicy: {
      type: String,
      required: [true, "Shipping policy is required"],
    },
    refundPolicy: {
      type: String,
      required: [true, "Refund policy is required"],
    },
    specification: {
      type: String,
      required: [true, "Product specification is required"],
    },
    tags: {
      type: [String],
      default: [],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },
    images: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least one product image is required",
      },
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
    isBestSeller: {
      type: Boolean,
      default: false,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviews: {
      type: Number,
      default: 0,
      min: 0,
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

productSchema.pre("validate", function () {
  if (this.title && (!this.slug || this.isModified("title"))) {
    const generated = toSlug(this.title);
    this.slug = generated || `product-${Date.now()}`;
  }
});

module.exports = mongoose.model("Product", productSchema);
