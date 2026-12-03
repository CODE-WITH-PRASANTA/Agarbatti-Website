const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const {
  getBlogs,
  getBlogById,
  getBlogBySlug,
  createBlog,
  updateBlog,
  toggleBlogStatus,
  bulkUpdateBlogStatus,
  deleteBlog,
  bulkDeleteBlogs,
} = require("../controllers/blogController");

const router = express.Router();

const uploadDir = path.join(__dirname, "..", "uploads", "blogs");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `blog-${unique}${ext}`);
  },
});

const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      cb(new Error("Only JPG, PNG, and WEBP images are allowed"));
      return;
    }
    cb(null, true);
  },
});

const uploadCoverImage = (req, res, next) => {
  const contentType = req.headers["content-type"] || "";
  if (!contentType.includes("multipart/form-data")) {
    return next();
  }
  upload.single("coverImage")(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "Cover image upload failed",
      });
    }
    return next();
  });
};

router.get("/", getBlogs);
router.patch("/bulk/status", bulkUpdateBlogStatus);
router.post("/bulk/delete", bulkDeleteBlogs);
router.get("/slug/:slug", getBlogBySlug);
router.get("/:id", getBlogById);
router.post("/", uploadCoverImage, createBlog);
router.put("/:id", uploadCoverImage, updateBlog);
router.patch("/:id/status", toggleBlogStatus);
router.delete("/:id", deleteBlog);

module.exports = router;
