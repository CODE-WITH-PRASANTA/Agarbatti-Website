const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    slug: { type: String, trim: true, default: "" },
    name: { type: String, required: true, trim: true },
    category: { type: String, trim: true, default: "" },
    fragrance: { type: String, trim: true, default: "Natural" },
    price: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0, max: 100 },
    qty: { type: Number, default: 1, min: 1, max: 20 },
    image: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    items: {
      type: [cartItemSchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Cart", cartSchema);
