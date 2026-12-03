const mongoose = require("mongoose");

const toSlug = (text) =>
  String(text || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Blog title is required"],
      trim: true,
      maxlength: [180, "Blog title cannot exceed 180 characters"],
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    excerpt: {
      type: String,
      trim: true,
      default: "",
      maxlength: [400, "Excerpt cannot exceed 400 characters"],
    },
    content: {
      type: String,
      required: [true, "Blog content is required"],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },
    coverImage: {
      type: String,
      default: "",
      trim: true,
    },
    author: {
      type: String,
      trim: true,
      default: "Devguru Editorial",
      maxlength: [80, "Author name cannot exceed 80 characters"],
    },
    readTime: {
      type: String,
      trim: true,
      default: "4 min read",
      maxlength: [40, "Read time cannot exceed 40 characters"],
    },
    tags: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["Draft", "Published"],
      default: "Draft",
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
    metaTitle: {
      type: String,
      trim: true,
      default: "",
      maxlength: [160, "Meta title cannot exceed 160 characters"],
    },
    metaKeywords: {
      type: String,
      trim: true,
      default: "",
      maxlength: [300, "Meta keywords cannot exceed 300 characters"],
    },
    metaDescription: {
      type: String,
      trim: true,
      default: "",
      maxlength: [320, "Meta description cannot exceed 320 characters"],
    },
  },
  { timestamps: true }
);

blogSchema.pre("validate", function () {
  if (this.title && (!this.slug || this.isModified("title"))) {
    const generated = toSlug(this.title);
    this.slug = generated || `blog-${Date.now()}`;
  }
});

module.exports = mongoose.model("Blog", blogSchema);
