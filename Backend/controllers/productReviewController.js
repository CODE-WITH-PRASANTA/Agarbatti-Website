const mongoose = require("mongoose");
const Product = require("../models/Product");
const ProductReview = require("../models/ProductReview");

const toSlug = (text) =>
  String(text || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const resolveProductBySlugOrId = async (rawInput) => {
  const raw = decodeURIComponent(String(rawInput || "")).trim();
  if (!raw) return null;

  if (mongoose.Types.ObjectId.isValid(raw)) {
    const byId = await Product.findById(raw).select("_id title slug status");
    if (byId) return byId;
  }

  const lower = raw.toLowerCase();
  const bySlug = await Product.findOne({ slug: lower }).select("_id title slug status");
  if (bySlug) return bySlug;

  const normalized = toSlug(lower);
  if (normalized) {
    const byNormalized = await Product.findOne({ slug: normalized }).select(
      "_id title slug status"
    );
    if (byNormalized) return byNormalized;
  }

  const all = await Product.find().select("_id title slug status");
  return (
    all.find((p) => toSlug(p.title) === lower || toSlug(p.title) === normalized) ||
    null
  );
};

/**
 * Recalculates average rating and published review count for a single product
 * and writes those aggregates back to the Product document.
 */
const syncProductReviewStats = async (productId) => {
  if (!productId || !mongoose.Types.ObjectId.isValid(String(productId))) {
    return { rating: 0, reviews: 0 };
  }
  const objectId = new mongoose.Types.ObjectId(String(productId));

  const [agg] = await ProductReview.aggregate([
    { $match: { product: objectId, status: "Published" } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const reviews = agg ? Number(agg.count) || 0 : 0;
  const rating =
    agg && Number.isFinite(agg.avgRating)
      ? Math.round(agg.avgRating * 10) / 10
      : 0;

  await Product.findByIdAndUpdate(objectId, { rating, reviews });
  return { rating, reviews };
};

const syncManyProductStats = async (productIds = []) => {
  const uniqueIds = Array.from(
    new Set(productIds.map((id) => String(id || "")).filter(Boolean))
  );
  await Promise.all(uniqueIds.map((id) => syncProductReviewStats(id)));
};

const submitProductReview = async (req, res) => {
  try {
    const productRef = req.body.productId || req.body.productSlug || "";
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email =
      typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    const comment =
      typeof req.body.comment === "string" ? req.body.comment.trim() : "";
    const rating = Number(req.body.rating);

    const product = await resolveProductBySlugOrId(productRef);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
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
        message: "Please select a star rating between 1 and 5",
      });
    }
    if (!comment) {
      return res.status(400).json({
        success: false,
        message: "Please write your review",
      });
    }

    const existing = await ProductReview.findOne({
      product: product._id,
      email,
    }).select("_id");

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted a review for this product.",
      });
    }

    const userId =
      req.body.userId && mongoose.Types.ObjectId.isValid(req.body.userId)
        ? req.body.userId
        : null;

    const created = await ProductReview.create({
      product: product._id,
      user: userId,
      name,
      email,
      rating,
      title,
      comment,
      status: "Draft",
      publishedAt: null,
    });

    return res.status(201).json({
      success: true,
      message: "Thank you! Your review has been submitted.",
      data: created,
    });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted a review for this product.",
      });
    }
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to submit product review",
    });
  }
};

const getReviewsForProduct = async (req, res) => {
  try {
    const product = await resolveProductBySlugOrId(req.params.slugOrId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const reviews = await ProductReview.find({
      product: product._id,
      status: "Published",
    })
      .select("-email")
      .sort({ publishedAt: -1, createdAt: -1 })
      .lean();

    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;
    for (const r of reviews) {
      const val = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 0)));
      breakdown[val] += 1;
      sum += Number(r.rating) || 0;
    }

    const total = reviews.length;
    const avg = total > 0 ? Math.round((sum / total) * 10) / 10 : 0;

    return res.status(200).json({
      success: true,
      data: reviews,
      stats: {
        rating: avg,
        reviews: total,
        breakdown,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to load product reviews",
    });
  }
};

const getAllProductReviews = async (req, res) => {
  try {
    const filter = {};
    const statusParam = typeof req.query.status === "string" ? req.query.status : "";
    if (statusParam === "Draft" || statusParam === "Published") {
      filter.status = statusParam;
    }
    if (
      req.query.productId &&
      mongoose.Types.ObjectId.isValid(String(req.query.productId))
    ) {
      filter.product = req.query.productId;
    }

    const reviews = await ProductReview.find(filter)
      .populate("product", "title slug images price")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to fetch product reviews",
    });
  }
};

const toggleProductReviewStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    const item = await ProductReview.findById(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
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

    const stats = await syncProductReviewStats(item.product);
    await item.populate("product", "title slug images price");

    return res.status(200).json({
      success: true,
      message: `Review marked as ${nextStatus}`,
      data: item,
      stats,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to update review status",
    });
  }
};

const bulkUpdateProductReviewStatus = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];
    const status = req.body.status;

    if (ids.length === 0 || (status !== "Draft" && status !== "Published")) {
      return res.status(400).json({
        success: false,
        message: "Valid review IDs and status are required",
      });
    }

    const affected = await ProductReview.find({ _id: { $in: ids } }).select("product");
    const productIds = affected.map((r) => r.product);

    const update = {
      status,
      publishedAt: status === "Published" ? new Date() : null,
    };
    await ProductReview.updateMany({ _id: { $in: ids } }, { $set: update });
    await syncManyProductStats(productIds);

    return res.status(200).json({
      success: true,
      message: `${ids.length} review(s) updated to ${status}`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to bulk update reviews",
    });
  }
};

const deleteProductReview = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    const deleted = await ProductReview.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    await syncProductReviewStats(deleted.product);

    return res.status(200).json({
      success: true,
      message: "Review deleted",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to delete review",
    });
  }
};

const bulkDeleteProductReviews = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];

    if (ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid review IDs provided",
      });
    }

    const affected = await ProductReview.find({ _id: { $in: ids } }).select("product");
    const productIds = affected.map((r) => r.product);

    await ProductReview.deleteMany({ _id: { $in: ids } });
    await syncManyProductStats(productIds);

    return res.status(200).json({
      success: true,
      message: `${ids.length} review(s) deleted`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to delete reviews",
    });
  }
};

module.exports = {
  submitProductReview,
  getReviewsForProduct,
  getAllProductReviews,
  toggleProductReviewStatus,
  bulkUpdateProductReviewStatus,
  deleteProductReview,
  bulkDeleteProductReviews,
};
