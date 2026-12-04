const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const Blog = require("../models/Blog");
const Category = require("../models/Category");

const UPLOADS_ROOT = path.resolve(__dirname, "..", "uploads", "blogs");

const toSlug = (text) =>
  String(text || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const buildUniqueSlug = async (title, excludeId = null) => {
  const base = toSlug(title) || `blog-${Date.now()}`;
  let candidate = base;
  let count = 2;
  while (true) {
    const query = excludeId
      ? { slug: candidate, _id: { $ne: excludeId } }
      : { slug: candidate };
    const exists = await Blog.findOne(query).select("_id");
    if (!exists) return candidate;
    candidate = `${base}-${count}`;
    count += 1;
  }
};

const stripHtml = (html) =>
  String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

const estimateReadTime = (html) => {
  const text = stripHtml(html);
  const words = text ? text.split(/\s+/).length : 0;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
};

const parseTags = (raw) => {
  let list = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === "string" && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      list = Array.isArray(parsed) ? parsed : raw.split(",");
    } catch {
      list = raw.split(",");
    }
  }
  return list
    .map((t) => String(t).trim())
    .filter(Boolean)
    .slice(0, 10);
};

const toPublicImagePath = (file) => `/uploads/blogs/${file.filename}`;

const removeUploadIfUnused = async (imagePath, excludeBlogId = null) => {
  if (!imagePath || typeof imagePath !== "string") return;
  if (!imagePath.startsWith("/uploads/blogs/")) return;

  const query = excludeBlogId
    ? { coverImage: imagePath, _id: { $ne: excludeBlogId } }
    : { coverImage: imagePath };
  const inUse = await Blog.exists(query);
  if (inUse) return;

  const filename = path.basename(imagePath);
  const fullPath = path.resolve(UPLOADS_ROOT, filename);
  if (fullPath.startsWith(UPLOADS_ROOT)) {
    fs.promises.unlink(fullPath).catch(() => {
      /* ignore missing file */
    });
  }
};

const getBlogs = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status === "Draft" || req.query.status === "Published") {
      filter.status = req.query.status;
    }
    if (
      req.query.category &&
      mongoose.Types.ObjectId.isValid(req.query.category)
    ) {
      filter.category = req.query.category;
    }

    const blogs = await Blog.find(filter)
      .populate("category", "name slug isActive")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: blogs,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to fetch blogs",
    });
  }
};

const getBlogById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID",
      });
    }

    const blog = await Blog.findById(id).populate(
      "category",
      "name slug isActive"
    );
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: blog,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to fetch blog",
    });
  }
};

const getBlogBySlug = async (req, res) => {
  try {
    const rawSlug = decodeURIComponent(req.params.slug || "").trim();
    const lowerSlug = rawSlug.toLowerCase();
    const normalized = toSlug(rawSlug);
    const statusFilter = req.query.preview === "true" ? {} : { status: "Published" };

    let blog = null;
    if (mongoose.Types.ObjectId.isValid(rawSlug)) {
      blog = await Blog.findOne({ _id: rawSlug, ...statusFilter }).populate(
        "category",
        "name slug isActive"
      );
    }

    if (!blog && lowerSlug) {
      blog = await Blog.findOne({ slug: lowerSlug, ...statusFilter }).populate(
        "category",
        "name slug isActive"
      );
    }

    if (!blog && normalized && normalized !== lowerSlug) {
      blog = await Blog.findOne({ slug: normalized, ...statusFilter }).populate(
        "category",
        "name slug isActive"
      );
    }

    if (!blog) {
      const candidates = await Blog.find(statusFilter).populate(
        "category",
        "name slug isActive"
      );
      blog =
        candidates.find(
          (b) => toSlug(b.title) === lowerSlug || toSlug(b.title) === normalized
        ) || null;
    }

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    await Blog.updateOne({ _id: blog._id }, { $inc: { views: 1 } }).catch(() => {});

    return res.status(200).json({
      success: true,
      data: blog,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to fetch blog",
    });
  }
};

const createBlog = async (req, res) => {
  try {
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    const content =
      typeof req.body.content === "string" ? req.body.content.trim() : "";
    const excerpt =
      typeof req.body.excerpt === "string" ? req.body.excerpt.trim() : "";
    const categoryId =
      typeof req.body.category === "string" ? req.body.category.trim() : "";
    const author =
      typeof req.body.author === "string" && req.body.author.trim()
        ? req.body.author.trim()
        : "Devguru Editorial";
    const status = req.body.status === "Published" ? "Published" : "Draft";

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Blog title is required",
      });
    }
    if (!stripHtml(content)) {
      return res.status(400).json({
        success: false,
        message: "Blog content is required",
      });
    }
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid category",
      });
    }

    const catExists = await Category.findById(categoryId).select("_id");
    if (!catExists) {
      return res.status(404).json({
        success: false,
        message: "Selected category was not found",
      });
    }

    const slugInput =
      typeof req.body.slug === "string" ? req.body.slug.trim() : "";
    const slug = await buildUniqueSlug(slugInput || title);
    const metaTitle =
      typeof req.body.metaTitle === "string" ? req.body.metaTitle.trim() : "";
    const metaKeywords =
      typeof req.body.metaKeywords === "string" ? req.body.metaKeywords.trim() : "";
    const metaDescription =
      typeof req.body.metaDescription === "string"
        ? req.body.metaDescription.trim()
        : "";
    const readTime =
      typeof req.body.readTime === "string" && req.body.readTime.trim()
        ? req.body.readTime.trim()
        : estimateReadTime(content);
    const tags = parseTags(req.body.tags);
    const coverImage = req.file ? toPublicImagePath(req.file) : "";

    const created = await Blog.create({
      title,
      slug,
      excerpt: excerpt || stripHtml(content).slice(0, 180),
      content,
      category: categoryId,
      coverImage,
      author,
      readTime,
      tags,
      metaTitle,
      metaKeywords,
      metaDescription,
      status,
      publishedAt: status === "Published" ? new Date() : null,
    });

    const populated = await Blog.findById(created._id).populate(
      "category",
      "name slug isActive"
    );

    return res.status(201).json({
      success: true,
      message: `Blog ${status === "Published" ? "published" : "saved as draft"} successfully`,
      data: populated,
    });
  } catch (err) {
    if (req.file) {
      removeUploadIfUnused(toPublicImagePath(req.file)).catch(() => {});
    }
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to create blog",
    });
  }
};

const updateBlog = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID",
      });
    }

    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    const previousCover = blog.coverImage;

    if (typeof req.body.title === "string") {
      const nextTitle = req.body.title.trim();
      if (!nextTitle) {
        return res.status(400).json({
          success: false,
          message: "Blog title cannot be empty",
        });
      }
      if (nextTitle !== blog.title) {
        blog.title = nextTitle;
        blog.slug = await buildUniqueSlug(nextTitle, blog._id);
      }
    }

    if (typeof req.body.slug === "string" && req.body.slug.trim()) {
      blog.slug = await buildUniqueSlug(req.body.slug.trim(), blog._id);
    }

    if (typeof req.body.content === "string") {
      const nextContent = req.body.content.trim();
      if (!stripHtml(nextContent)) {
        return res.status(400).json({
          success: false,
          message: "Blog content cannot be empty",
        });
      }
      blog.content = nextContent;
    }

    if (typeof req.body.excerpt === "string") {
      blog.excerpt =
        req.body.excerpt.trim() || stripHtml(blog.content).slice(0, 180);
    }

    if (typeof req.body.category === "string") {
      const categoryId = req.body.category.trim();
      if (!mongoose.Types.ObjectId.isValid(categoryId)) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid category",
        });
      }
      const catExists = await Category.findById(categoryId).select("_id");
      if (!catExists) {
        return res.status(404).json({
          success: false,
          message: "Selected category was not found",
        });
      }
      blog.category = categoryId;
    }

    if (typeof req.body.author === "string") {
      blog.author = req.body.author.trim() || "Devguru Editorial";
    }

    if (typeof req.body.readTime === "string") {
      blog.readTime = req.body.readTime.trim() || estimateReadTime(blog.content);
    }

    if (typeof req.body.metaTitle === "string") {
      blog.metaTitle = req.body.metaTitle.trim();
    }
    if (typeof req.body.metaKeywords === "string") {
      blog.metaKeywords = req.body.metaKeywords.trim();
    }
    if (typeof req.body.metaDescription === "string") {
      blog.metaDescription = req.body.metaDescription.trim();
    }

    if (req.body.tags !== undefined) {
      blog.tags = parseTags(req.body.tags);
    }

    if (req.body.status === "Draft" || req.body.status === "Published") {
      const wasDraft = blog.status !== "Published";
      blog.status = req.body.status;
      if (req.body.status === "Published" && (wasDraft || !blog.publishedAt)) {
        blog.publishedAt = new Date();
      }
    }

    if (req.file) {
      blog.coverImage = toPublicImagePath(req.file);
    } else if (req.body.removeCoverImage === "true" || req.body.removeCoverImage === true) {
      blog.coverImage = "";
    }

    await blog.save();

    if (previousCover && previousCover !== blog.coverImage) {
      await removeUploadIfUnused(previousCover, blog._id);
    }

    const populated = await Blog.findById(blog._id).populate(
      "category",
      "name slug isActive"
    );

    return res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      data: populated,
    });
  } catch (err) {
    if (req.file) {
      removeUploadIfUnused(toPublicImagePath(req.file)).catch(() => {});
    }
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to update blog",
    });
  }
};

const toggleBlogStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID",
      });
    }

    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    const nextStatus =
      req.body.status === "Draft" || req.body.status === "Published"
        ? req.body.status
        : blog.status === "Published"
          ? "Draft"
          : "Published";

    blog.status = nextStatus;
    if (nextStatus === "Published" && !blog.publishedAt) {
      blog.publishedAt = new Date();
    }
    await blog.save();

    const populated = await Blog.findById(blog._id).populate(
      "category",
      "name slug isActive"
    );

    return res.status(200).json({
      success: true,
      message: `Blog marked as ${nextStatus}`,
      data: populated,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to update blog status",
    });
  }
};

const bulkUpdateBlogStatus = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];
    const status = req.body.status;

    if (ids.length === 0 || (status !== "Draft" && status !== "Published")) {
      return res.status(400).json({
        success: false,
        message: "Valid blog IDs and status (Draft/Published) are required",
      });
    }

    const update = { status };
    if (status === "Published") {
      update.publishedAt = new Date();
    }

    await Blog.updateMany({ _id: { $in: ids } }, { $set: update });

    return res.status(200).json({
      success: true,
      message: `${ids.length} blog(s) set to ${status}`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to bulk update blogs",
    });
  }
};

const deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID",
      });
    }

    const deleted = await Blog.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    if (deleted.coverImage) {
      await removeUploadIfUnused(deleted.coverImage, deleted._id);
    }

    return res.status(200).json({
      success: true,
      message: "Blog deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to delete blog",
    });
  }
};

const bulkDeleteBlogs = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];

    if (ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Valid blog IDs are required",
      });
    }

    const targets = await Blog.find({ _id: { $in: ids } }).select("coverImage");
    await Blog.deleteMany({ _id: { $in: ids } });

    await Promise.all(
      targets.map((doc) => removeUploadIfUnused(doc.coverImage, doc._id))
    );

    return res.status(200).json({
      success: true,
      message: `${ids.length} blog(s) deleted`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to delete blogs",
    });
  }
};

module.exports = {
  getBlogs,
  getBlogById,
  getBlogBySlug,
  createBlog,
  updateBlog,
  toggleBlogStatus,
  bulkUpdateBlogStatus,
  deleteBlog,
  bulkDeleteBlogs,
};
