const express = require("express");
const {
  submitProductReview,
  getReviewsForProduct,
  getAllProductReviews,
  toggleProductReviewStatus,
  bulkUpdateProductReviewStatus,
  deleteProductReview,
  bulkDeleteProductReviews,
} = require("../controllers/productReviewController");

const router = express.Router();

router.get("/product/:slugOrId", getReviewsForProduct);
router.get("/", getAllProductReviews);
router.post("/", submitProductReview);
router.patch("/bulk/status", bulkUpdateProductReviewStatus);
router.post("/bulk/delete", bulkDeleteProductReviews);
router.patch("/:id/status", toggleProductReviewStatus);
router.delete("/:id", deleteProductReview);

module.exports = router;
