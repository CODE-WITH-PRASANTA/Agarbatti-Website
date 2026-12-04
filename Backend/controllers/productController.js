const mongoose = require("mongoose");
const Product = require("../models/Product");
const Category = require("../models/Category");

const parseJsonArray = (raw) => {
  if (Array.isArray(raw)) return raw;
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
};

const toPublicImagePath = (file) => `/uploads/products/${file.filename}`;

const toSlug = (text) =>
  String(text || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const buildUniqueSlug = async (title, excludeId = null) => {
  const base = toSlug(title) || `product-${Date.now()}`;
  let candidate = base;
  let count = 2;
  while (true) {
    const query = excludeId
      ? { slug: candidate, _id: { $ne: excludeId } }
      : { slug: candidate };
    const exists = await Product.findOne(query).select("_id");
    if (!exists) return candidate;
    candidate = `${base}-${count}`;
    count += 1;
  }
};

const normalizeTags = (raw) =>
  parseJsonArray(raw)
    .map((t) => String(t).trim())
    .filter(Boolean)
    .slice(0, 10);

const getProducts = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status === "Active" || req.query.status === "Inactive") {
      filter.status = req.query.status;
    }
    if (req.query.category && mongoose.Types.ObjectId.isValid(req.query.category)) {
      filter.category = req.query.category;
    }
    if (req.query.bestSeller === "true") {
      filter.isBestSeller = true;
    }

    const products = await Product.find(filter)
      .populate("category", "name slug isActive")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: products,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch products",
    });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id).populate(
      "category",
      "name slug isActive"
    );
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch product",
    });
  }
};

const findProductBySlugOrId = async (rawInput) => {
  const rawSlug = decodeURIComponent(rawInput || "").trim().toLowerCase();
  if (!rawSlug) return null;

  let product = null;
  if (mongoose.Types.ObjectId.isValid(rawSlug)) {
    product = await Product.findById(rawSlug).populate(
      "category",
      "name slug isActive"
    );
  }

  if (!product) {
    product = await Product.findOne({ slug: rawSlug }).populate(
      "category",
      "name slug isActive"
    );
  }

  if (!product) {
    const normalized = toSlug(rawSlug);
    if (normalized) {
      product = await Product.findOne({ slug: normalized }).populate(
        "category",
        "name slug isActive"
      );
    }
  }

  if (!product) {
    const all = await Product.find().populate("category", "name slug isActive");
    product =
      all.find(
        (p) =>
          toSlug(p.title) === rawSlug ||
          toSlug(p.title) === toSlug(rawSlug) ||
          String(p._id) === rawSlug
      ) || null;
  }

  return product;
};

const getProductBySlug = async (req, res) => {
  try {
    const rawSlug = decodeURIComponent(req.params.slug || "").trim().toLowerCase();
    if (!rawSlug) {
      return res.status(400).json({
        success: false,
        message: "Product slug is required",
      });
    }

    const product = await findProductBySlugOrId(req.params.slug);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch product",
    });
  }
};

/**
 * Fetch active products related to the current product from MongoDB,
 * prioritized by matching category, shared tags, fragrance, and recency.
 */
const getRelatedProducts = async (req, res) => {
  try {
    const rawSlug = decodeURIComponent(req.params.slug || "").trim();
    if (!rawSlug) {
      return res.status(400).json({
        success: false,
        message: "Product slug or ID is required",
      });
    }

    const current = await findProductBySlugOrId(rawSlug);
    if (!current) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const limit = Math.min(12, Math.max(1, Number(req.query.limit) || 4));
    const currentCategoryId = current.category?._id
      ? String(current.category._id)
      : current.category
        ? String(current.category)
        : "";
    const currentFragrance = String(current.fragrance || "").trim().toLowerCase();
    const currentTags = new Set(
      (Array.isArray(current.tags) ? current.tags : [])
        .map((t) => String(t).trim().toLowerCase())
        .filter(Boolean)
    );

    const candidates = await Product.find({
      status: "Active",
      _id: { $ne: current._id },
    })
      .populate("category", "name slug isActive")
      .sort({ createdAt: -1 });

    const scored = candidates.map((item) => {
      let score = 0;
      const itemCategoryId = item.category?._id
        ? String(item.category._id)
        : item.category
          ? String(item.category)
          : "";
      if (currentCategoryId && itemCategoryId === currentCategoryId) {
        score += 10;
      }
      const itemFragrance = String(item.fragrance || "").trim().toLowerCase();
      if (currentFragrance && itemFragrance && itemFragrance === currentFragrance) {
        score += 4;
      }
      if (currentTags.size > 0 && Array.isArray(item.tags)) {
        for (const t of item.tags) {
          if (currentTags.has(String(t).trim().toLowerCase())) {
            score += 3;
          }
        }
      }
      if (item.isBestSeller) score += 1;
      return { item, score };
    });

    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(b.item.createdAt || 0) - new Date(a.item.createdAt || 0);
    });

    return res.status(200).json({
      success: true,
      data: scored.slice(0, limit).map((entry) => entry.item),
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch related products",
    });
  }
};

const createProduct = async (req, res) => {
  try {
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    const subtitle =
      typeof req.body.subtitle === "string" ? req.body.subtitle.trim() : "";
    const description =
      typeof req.body.description === "string" ? req.body.description : "";
    const price = Number(req.body.price);
    const discount =
      req.body.discount === undefined || req.body.discount === ""
        ? 0
        : Number(req.body.discount);
    const minOrderQuantity = Number(
      req.body.minOrderQuantity ?? req.body.minQty ?? 1
    );
    const stock =
      req.body.stock === undefined || req.body.stock === ""
        ? 0
        : Number(req.body.stock);
    const fragrance =
      typeof req.body.fragrance === "string" ? req.body.fragrance.trim() : "";
    const sticks =
      typeof req.body.sticks === "string" ? req.body.sticks.trim() : "";
    const duration =
      typeof req.body.duration === "string" ? req.body.duration.trim() : "";
    const madeIn =
      typeof req.body.madeIn === "string" ? req.body.madeIn.trim() : "";
    const howToUse =
      typeof req.body.howToUse === "string" ? req.body.howToUse.trim() : "";
    const shippingPolicy =
      typeof req.body.shippingPolicy === "string" ? req.body.shippingPolicy : "";
    const refundPolicy =
      typeof req.body.refundPolicy === "string" ? req.body.refundPolicy : "";
    const specification =
      typeof req.body.specification === "string" ? req.body.specification : "";
    const categoryId = req.body.category;
    const status =
      req.body.status === "Inactive" ? "Inactive" : "Active";
    const isBestSeller =
      req.body.isBestSeller === true || req.body.isBestSeller === "true";
    const tags = normalizeTags(req.body.tags);

    const uploadedImages = Array.isArray(req.files)
      ? req.files.map(toPublicImagePath)
      : [];
    const bodyImages = parseJsonArray(req.body.images).map((img) =>
      String(img).trim()
    );
    const images = [...uploadedImages, ...bodyImages].filter(Boolean);

    if (!title) {
      return res.status(400).json({ success: false, message: "Product title is required" });
    }
    if (!description.trim()) {
      return res.status(400).json({ success: false, message: "Product description is required" });
    }
    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({ success: false, message: "Price must be greater than 0" });
    }
    if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
      return res.status(400).json({ success: false, message: "Discount must be between 0 and 100" });
    }
    if (!Number.isFinite(minOrderQuantity) || minOrderQuantity < 1) {
      return res.status(400).json({ success: false, message: "Minimum order quantity must be at least 1" });
    }
    if (!shippingPolicy.trim() || !refundPolicy.trim() || !specification.trim()) {
      return res.status(400).json({
        success: false,
        message: "Shipping policy, refund policy, and specification are required",
      });
    }
    if (!categoryId || !mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({ success: false, message: "Valid category is required" });
    }

    const categoryExists = await Category.findById(categoryId);
    if (!categoryExists) {
      return res.status(404).json({ success: false, message: "Selected category not found" });
    }

    if (images.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one product image is required",
      });
    }

    const slug = await buildUniqueSlug(title);

    const product = await Product.create({
      title,
      slug,
      subtitle,
      description,
      price,
      discount,
      minOrderQuantity,
      stock: Number.isFinite(stock) && stock >= 0 ? stock : 0,
      fragrance,
      sticks,
      duration,
      madeIn,
      howToUse,
      shippingPolicy,
      refundPolicy,
      specification,
      tags,
      category: categoryId,
      images: images.slice(0, 10),
      status,
      isBestSeller,
    });

    const populated = await product.populate("category", "name slug isActive");

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: populated,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to create product",
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (typeof req.body.title === "string") {
      const nextTitle = req.body.title.trim();
      if (!nextTitle) {
        return res.status(400).json({ success: false, message: "Product title cannot be empty" });
      }
      if (nextTitle !== product.title || !product.slug) {
        product.slug = await buildUniqueSlug(nextTitle, id);
      }
      product.title = nextTitle;
    }

    if (typeof req.body.subtitle === "string") {
      product.subtitle = req.body.subtitle.trim();
    }
    if (typeof req.body.fragrance === "string") {
      product.fragrance = req.body.fragrance.trim();
    }
    if (typeof req.body.sticks === "string") {
      product.sticks = req.body.sticks.trim();
    }
    if (typeof req.body.duration === "string") {
      product.duration = req.body.duration.trim();
    }
    if (typeof req.body.madeIn === "string") {
      product.madeIn = req.body.madeIn.trim();
    }
    if (typeof req.body.howToUse === "string") {
      product.howToUse = req.body.howToUse.trim();
    }

    if (typeof req.body.description === "string") {
      if (!req.body.description.trim()) {
        return res.status(400).json({ success: false, message: "Product description cannot be empty" });
      }
      product.description = req.body.description;
    }

    if (req.body.price !== undefined) {
      const price = Number(req.body.price);
      if (!Number.isFinite(price) || price <= 0) {
        return res.status(400).json({ success: false, message: "Price must be greater than 0" });
      }
      product.price = price;
    }

    if (req.body.discount !== undefined) {
      const discount = req.body.discount === "" ? 0 : Number(req.body.discount);
      if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
        return res.status(400).json({ success: false, message: "Discount must be between 0 and 100" });
      }
      product.discount = discount;
    }

    if (req.body.minOrderQuantity !== undefined || req.body.minQty !== undefined) {
      const minQty = Number(req.body.minOrderQuantity ?? req.body.minQty);
      if (!Number.isFinite(minQty) || minQty < 1) {
        return res.status(400).json({ success: false, message: "Minimum order quantity must be at least 1" });
      }
      product.minOrderQuantity = minQty;
    }

    if (req.body.stock !== undefined) {
      const stock = Number(req.body.stock);
      if (!Number.isFinite(stock) || stock < 0) {
        return res.status(400).json({ success: false, message: "Stock must be 0 or more" });
      }
      product.stock = stock;
    }

    if (typeof req.body.shippingPolicy === "string") {
      if (!req.body.shippingPolicy.trim()) {
        return res.status(400).json({ success: false, message: "Shipping policy cannot be empty" });
      }
      product.shippingPolicy = req.body.shippingPolicy;
    }

    if (typeof req.body.refundPolicy === "string") {
      if (!req.body.refundPolicy.trim()) {
        return res.status(400).json({ success: false, message: "Refund policy cannot be empty" });
      }
      product.refundPolicy = req.body.refundPolicy;
    }

    if (typeof req.body.specification === "string") {
      if (!req.body.specification.trim()) {
        return res.status(400).json({ success: false, message: "Specification cannot be empty" });
      }
      product.specification = req.body.specification;
    }

    if (req.body.tags !== undefined) {
      product.tags = normalizeTags(req.body.tags);
    }

    if (req.body.category !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(req.body.category)) {
        return res.status(400).json({ success: false, message: "Valid category is required" });
      }
      const categoryExists = await Category.findById(req.body.category);
      if (!categoryExists) {
        return res.status(404).json({ success: false, message: "Selected category not found" });
      }
      product.category = req.body.category;
    }

    if (req.body.status === "Active" || req.body.status === "Inactive") {
      product.status = req.body.status;
    }
    if (req.body.isBestSeller !== undefined) {
      product.isBestSeller =
        req.body.isBestSeller === true || req.body.isBestSeller === "true";
    }

    const hasNewFiles = Array.isArray(req.files) && req.files.length > 0;
    const hasExistingImagesField = req.body.existingImages !== undefined;

    if (hasNewFiles || hasExistingImagesField) {
      const keptExisting = hasExistingImagesField
        ? parseJsonArray(req.body.existingImages)
            .map((img) => String(img).trim())
            .filter(Boolean)
        : product.images;
      const newImages = hasNewFiles ? req.files.map(toPublicImagePath) : [];
      const merged = [...keptExisting, ...newImages].slice(0, 10);

      if (merged.length === 0) {
        return res.status(400).json({
          success: false,
          message: "At least one product image is required",
        });
      }
      product.images = merged;
    }

    const updated = await product.save();
    const populated = await updated.populate("category", "name slug isActive");

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: populated,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to update product",
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
      data: deleted,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to delete product",
    });
  }
};

const bulkUpdateStatus = async (req, res) => {
  try {
    const ids = parseJsonArray(req.body.ids).filter((id) =>
      mongoose.Types.ObjectId.isValid(id)
    );
    const status = req.body.status;

    if (ids.length === 0) {
      return res.status(400).json({ success: false, message: "No valid product IDs provided" });
    }
    if (status !== "Active" && status !== "Inactive") {
      return res.status(400).json({ success: false, message: "Invalid status value" });
    }

    await Product.updateMany({ _id: { $in: ids } }, { $set: { status } });

    return res.status(200).json({
      success: true,
      message: `Updated ${ids.length} product(s) to ${status}`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to update product status",
    });
  }
};

const bulkDeleteProducts = async (req, res) => {
  try {
    const ids = parseJsonArray(req.body.ids).filter((id) =>
      mongoose.Types.ObjectId.isValid(id)
    );

    if (ids.length === 0) {
      return res.status(400).json({ success: false, message: "No valid product IDs provided" });
    }

    await Product.deleteMany({ _id: { $in: ids } });

    return res.status(200).json({
      success: true,
      message: `Deleted ${ids.length} product(s)`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to delete products",
    });
  }
};

module.exports = {
  getProducts,
  getProductById,
  getProductBySlug,
  getRelatedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  bulkUpdateStatus,
  bulkDeleteProducts,
};
