const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema(
  {
    line: { type: String, trim: true, default: "", maxlength: 300 },
    city: { type: String, trim: true, default: "", maxlength: 100 },
    state: { type: String, trim: true, default: "", maxlength: 100 },
    pin: { type: String, trim: true, default: "", maxlength: 10 },
  },
  { _id: false }
);

const savedAddressSchema = new mongoose.Schema({
  label: { type: String, trim: true, default: "Home", maxlength: 40 },
  name: { type: String, trim: true, default: "", maxlength: 100 },
  phone: { type: String, trim: true, default: "", maxlength: 20 },
  line: { type: String, required: true, trim: true, maxlength: 300 },
  city: { type: String, required: true, trim: true, maxlength: 100 },
  state: { type: String, required: true, trim: true, maxlength: 100 },
  pin: { type: String, required: true, trim: true, maxlength: 10 },
  isDefault: { type: Boolean, default: false },
});

const USER_ROLES = ["Customer", "Manager", "Admin"];
const USER_STATUSES = ["Active", "Inactive", "Blocked"];

const userSchema = new mongoose.Schema(
  {
    userNo: {
      type: Number,
      unique: true,
      sparse: true,
      index: true,
    },
    googleId: {
      type: String,
      trim: true,
      sparse: true,
      unique: true,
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
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"],
    },
    passwordHash: {
      type: String,
      default: "",
      select: false,
    },
    passwordOtpHash: {
      type: String,
      default: "",
      select: false,
    },
    passwordOtpExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },
    passwordOtpVerified: {
      type: Boolean,
      default: false,
      select: false,
    },
    passwordOtpAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
    provider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },
    avatar: {
      type: String,
      trim: true,
      default: "",
    },
    phone: {
      type: String,
      trim: true,
      default: "",
      maxlength: [20, "Phone number cannot exceed 20 characters"],
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: "Customer",
    },
    status: {
      type: String,
      enum: USER_STATUSES,
      default: "Active",
    },
    address: {
      type: addressSchema,
      default: () => ({ line: "", city: "", state: "", pin: "" }),
    },
    addresses: {
      type: [savedAddressSchema],
      default: [],
    },
    lastLoginAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
module.exports.USER_ROLES = USER_ROLES;
module.exports.USER_STATUSES = USER_STATUSES;
