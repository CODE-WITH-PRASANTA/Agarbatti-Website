const mongoose = require("mongoose");

const ENQUIRY_CATEGORIES = [
  "Product",
  "Discount",
  "Shipping",
  "Return",
  "Payment",
  "Other",
];

const ENQUIRY_STATUSES = ["Pending", "In Progress", "Resolved"];

const enquirySchema = new mongoose.Schema(
  {
    enquiryNo: {
      type: Number,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"],
    },
    mobile: {
      type: String,
      trim: true,
      default: "",
      maxlength: [20, "Mobile number cannot exceed 20 characters"],
    },
    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
      maxlength: [160, "Subject cannot exceed 160 characters"],
    },
    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
      maxlength: [5000, "Message cannot exceed 5000 characters"],
    },
    category: {
      type: String,
      enum: ENQUIRY_CATEGORIES,
      default: "Other",
    },
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      default: "Pending",
    },
    reply: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Enquiry", enquirySchema);
module.exports.ENQUIRY_CATEGORIES = ENQUIRY_CATEGORIES;
module.exports.ENQUIRY_STATUSES = ENQUIRY_STATUSES;
