const express = require("express");
const {
  submitTestimonial,
  getTestimonials,
  toggleTestimonialStatus,
  bulkUpdateTestimonialStatus,
  deleteTestimonial,
  bulkDeleteTestimonials,
} = require("../controllers/testimonialController");

const router = express.Router();

router.get("/", getTestimonials);
router.post("/", submitTestimonial);
router.patch("/bulk/status", bulkUpdateTestimonialStatus);
router.post("/bulk/delete", bulkDeleteTestimonials);
router.patch("/:id/status", toggleTestimonialStatus);
router.delete("/:id", deleteTestimonial);

module.exports = router;
