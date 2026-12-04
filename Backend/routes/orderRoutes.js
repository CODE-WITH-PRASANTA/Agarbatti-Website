const express = require("express");
const {
  createOrder,
  createRazorpayOrder,
  verifyRazorpayPayment,
  recordCancelledRazorpayOrder,
  getMyOrders,
  getMyOrderById,
  retryOrderRazorpay,
  verifyExistingOrderPayment,
  updateExistingOrderPaymentAttempt,
  getOrders,
  updateOrder,
  bulkUpdateOrderStatus,
  deleteOrder,
  bulkDeleteOrders,
} = require("../controllers/orderController");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

// Authenticated Customer Routes
router.get("/my", requireAuth, getMyOrders);
router.get("/my/:id", requireAuth, getMyOrderById);
router.post("/my/:id/razorpay/create-order", requireAuth, retryOrderRazorpay);
router.post("/my/:id/razorpay/verify", requireAuth, verifyExistingOrderPayment);
router.post("/my/:id/razorpay/cancel", requireAuth, updateExistingOrderPaymentAttempt);
router.post("/razorpay/create-order", requireAuth, createRazorpayOrder);
router.post("/razorpay/verify", requireAuth, verifyRazorpayPayment);
router.post("/razorpay/cancel", requireAuth, recordCancelledRazorpayOrder);
router.post("/", requireAuth, createOrder);

// Admin Order Management Routes
router.get("/", getOrders);
router.patch("/bulk/status", bulkUpdateOrderStatus);
router.post("/bulk/delete", bulkDeleteOrders);
router.put("/:id", updateOrder);
router.delete("/:id", deleteOrder);

module.exports = router;
