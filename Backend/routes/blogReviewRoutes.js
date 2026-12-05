const express = require("express");
const {
  submitBlogReview,
  getReviewsForBlog,
  getAllBlogReviews,
  toggleBlogReviewStatus,
  bulkUpdateBlogReviewStatus,
  deleteBlogReview,
  bulkDeleteBlogReviews,
} = require("../controllers/blogReviewController");

const router = express.Router();

router.get("/blog/:slugOrId", getReviewsForBlog);
router.get("/", getAllBlogReviews);
router.post("/", submitBlogReview);
router.patch("/bulk/status", bulkUpdateBlogReviewStatus);
router.post("/bulk/delete", bulkDeleteBlogReviews);
router.patch("/:id/status", toggleBlogReviewStatus);
router.delete("/:id", deleteBlogReview);

module.exports = router;
