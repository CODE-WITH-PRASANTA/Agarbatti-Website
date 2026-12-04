const express = require("express");
const {
  createEnquiry,
  getEnquiries,
  updateEnquiry,
  bulkUpdateEnquiryStatus,
  deleteEnquiry,
  bulkDeleteEnquiries,
} = require("../controllers/enquiryController");

const router = express.Router();

router.get("/", getEnquiries);
router.post("/", createEnquiry);
router.patch("/bulk/status", bulkUpdateEnquiryStatus);
router.post("/bulk/delete", bulkDeleteEnquiries);
router.put("/:id", updateEnquiry);
router.delete("/:id", deleteEnquiry);

module.exports = router;
