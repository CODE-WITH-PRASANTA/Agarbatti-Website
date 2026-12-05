const mongoose = require("mongoose");
const Blog = require("../models/Blog");
const BlogReview = require("../models/BlogReview");

const toSlug = (text) =>
  String(text || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const resolveBlogBySlugOrId = async (rawInput) => {
  const raw = decodeURIComponent(String(rawInput || "")).trim();
  if (!raw) return null;

  if (mongoose.Types.ObjectId.isValid(raw)) {
    const byId = await Blog.findById(raw).select("_id title slug status");
    if (byId) return byId;
  }

  const lower = raw.toLowerCase();
  const bySlug = await Blog.findOne({ slug: lower }).select("_id title slug status");
  if (bySlug) return bySlug;

  const normalized = toSlug(lower);
  if (normalized) {
    const byNorm = await Blog.findOne({ slug: normalized }).select(
      "_id title slug status"
    );
    if (byNorm) return byNorm;
  }

  const all = await Blog.find().select("_id title slug status");
  return (
    all.find((b) => toSlug(b.title) === lower || toSlug(b.title) === normalized) ||
    null
  );
};

const submitBlogReview = async (req, res) => {
  try {
    const blogRef = req.body.blogId || req.body.blogSlug || "";
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email =
      typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const comment =
      typeof req.body.comment === "string" ? req.body.comment.trim() : "";
    const rawRating = req.body.rating;
    const rating =
      rawRating === undefined || rawRating === "" ? 5 : Number(rawRating);

    const blog = await resolveBlogBySlugOrId(blogRef);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog article not found",
      });
    }

    if (name.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Please enter your name (minimum 2 characters)",
      });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Please select a rating between 1 and 5",
      });
    }
    if (!comment) {
      return res.status(400).json({
        success: false,
        message: "Please write your comment",
      });
    }

    const existing = await BlogReview.findOne({
      blog: blog._id,
      email,
    }).select("_id");

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted a comment for this blog article.",
      });
    }

    const userId =
      req.body.userId && mongoose.Types.ObjectId.isValid(req.body.userId)
        ? req.body.userId
        : null;

    const created = await BlogReview.create({
      blog: blog._id,
      user: userId,
      name,
      email,
      rating,
      comment,
      status: "Draft",
      publishedAt: null,
    });

    return res.status(201).json({
      success: true,
      message: "Thank you! Your comment has been submitted.",
      data: created,
    });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted a comment for this blog article.",
      });
    }
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to submit comment",
    });
  }
};

const getReviewsForBlog = async (req, res) => {
  try {
    const blog = await resolveBlogBySlugOrId(req.params.slugOrId);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog article not found",
      });
    }

    const comments = await BlogReview.find({
      blog: blog._id,
      status: "Published",
    })
      .select("-email")
      .sort({ publishedAt: -1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: comments,
      count: comments.length,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to load blog comments",
    });
  }
};

const getAllBlogReviews = async (req, res) => {
  try {
    const filter = {};
    const statusParam = typeof req.query.status === "string" ? req.query.status : "";
    if (statusParam === "Draft" || statusParam === "Published") {
      filter.status = statusParam;
    }
    if (
      req.query.blogId &&
      mongoose.Types.ObjectId.isValid(String(req.query.blogId))
    ) {
      filter.blog = req.query.blogId;
    }

    const reviews = await BlogReview.find(filter)
      .populate("blog", "title slug coverImage")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to fetch blog reviews",
    });
  }
};

const toggleBlogReviewStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID",
      });
    }

    const item = await BlogReview.findById(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Blog comment not found",
      });
    }

    const nextStatus =
      req.body.status === "Draft" || req.body.status === "Published"
        ? req.body.status
        : item.status === "Published"
          ? "Draft"
          : "Published";

    item.status = nextStatus;
    item.publishedAt = nextStatus === "Published" ? item.publishedAt || new Date() : null;
    await item.save();
    await item.populate("blog", "title slug coverImage");

    return res.status(200).json({
      success: true,
      message: `Comment marked as ${nextStatus}`,
      data: item,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to update comment status",
    });
  }
};

const bulkUpdateBlogReviewStatus = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];
    const status = req.body.status;

    if (ids.length === 0 || (status !== "Draft" && status !== "Published")) {
      return res.status(400).json({
        success: false,
        message: "Valid comment IDs and status are required",
      });
    }

    const update = {
      status,
      publishedAt: status === "Published" ? new Date() : null,
    };
    await BlogReview.updateMany({ _id: { $in: ids } }, { $set: update });

    return res.status(200).json({
      success: true,
      message: `${ids.length} comment(s) updated to ${status}`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to update comments",
    });
  }
};

const deleteBlogReview = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID",
      });
    }

    const deleted = await BlogReview.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Blog comment not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Comment deleted",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to delete comment",
    });
  }
};

const bulkDeleteBlogReviews = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];

    if (ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid comment IDs provided",
      });
    }

    await BlogReview.deleteMany({ _id: { $in: ids } });

    return res.status(200).json({
      success: true,
      message: `${ids.length} comment(s) deleted`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to delete comments",
    });
  }
};

module.exports = {
  submitBlogReview,
  getReviewsForBlog,
  getAllBlogReviews,
  toggleBlogReviewStatus,
  bulkUpdateBlogReviewStatus,
  deleteBlogReview,
  bulkDeleteBlogReviews,
};
