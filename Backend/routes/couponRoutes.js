const express = require("express");
const {
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  bulkExpireCoupons,
  bulkDeleteCoupons,
} = require("../controllers/couponController");

const router = express.Router();

router.get("/", getCoupons);
router.patch("/bulk/expire", bulkExpireCoupons);
router.post("/bulk/delete", bulkDeleteCoupons);
router.post("/", createCoupon);
router.put("/:id", updateCoupon);
router.delete("/:id", deleteCoupon);

module.exports = router;
