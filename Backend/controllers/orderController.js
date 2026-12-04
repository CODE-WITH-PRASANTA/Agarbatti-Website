const crypto = require("crypto");
const mongoose = require("mongoose");
const Razorpay = require("razorpay");
const Order = require("../models/Order");
const Coupon = require("../models/Coupon");
const Product = require("../models/Product");
const Cart = require("../models/Cart");

const clearUserCart = async (userId) => {
  if (!userId) return;
  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: [] } },
    { upsert: true }
  );
};

const FREE_SHIPPING_ABOVE = 499;
const SHIPPING_FEE = 40;
const ALLOWED_PAYMENT_METHODS = ["Razorpay", "COD", "UPI", "Card"];
const ALLOWED_PAYMENT_STATUSES = ["Pending", "Paid", "Failed", "Cancelled"];
const ALLOWED_ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

const getRazorpayClient = () => {
  const key_id = (process.env.RAZORPAY_KEY_ID || "").trim();
  const key_secret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  if (!key_id || !key_secret) {
    throw new Error("Razorpay credentials are not configured on server");
  }
  return {
    keyId: key_id,
    keySecret: key_secret,
    client: new Razorpay({ key_id, key_secret }),
  };
};

const verifyRazorpaySignature = ({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
  keySecret,
}) => {
  const expectedSig = crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  const sigBuf = Buffer.from(razorpaySignature, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  return sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
};

const getNextOrderNo = async () => {
  const last = await Order.findOne({ orderNo: { $exists: true } })
    .sort({ orderNo: -1 })
    .select("orderNo")
    .lean();
  return (Number(last?.orderNo) || 0) + 1;
};

/**
 * Validates customer info, items against Product DB, shipping, and coupon
 * before either Razorpay checkout initialization or direct COD order creation.
 */
const prepareOrderCalculation = async (user, body) => {
  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (rawItems.length === 0) {
    return { errorStatus: 400, errorMessage: "Your cart is empty" };
  }

  const customerName =
    (typeof body.customerName === "string" && body.customerName.trim()) ||
    user.name;
  const customerPhone =
    (typeof body.customerPhone === "string" && body.customerPhone.trim()) ||
    user.phone ||
    "";
  const addr = body.shippingAddress || {};
  const line = typeof addr.line === "string" ? addr.line.trim() : "";
  const city = typeof addr.city === "string" ? addr.city.trim() : "";
  const state = typeof addr.state === "string" ? addr.state.trim() : "";
  const pin = typeof addr.pin === "string" ? addr.pin.trim() : "";

  if (!customerName || customerName.length < 2) {
    return { errorStatus: 400, errorMessage: "Please enter recipient name" };
  }
  if (!/^[6-9]\d{9}$/.test(customerPhone)) {
    return {
      errorStatus: 400,
      errorMessage: "Please enter a valid 10-digit mobile number",
    };
  }
  if (!line || !city || !state || !/^\d{6}$/.test(pin)) {
    return {
      errorStatus: 400,
      errorMessage: "Please enter complete delivery address and 6-digit pincode",
    };
  }

  const items = [];
  for (const raw of rawItems) {
    const qty = Math.max(1, Math.min(20, Number(raw?.qty) || 1));
    let price = Number(raw?.price) || 0;
    let name = typeof raw?.name === "string" ? raw.name.trim() : "";
    let fragrance =
      typeof raw?.fragrance === "string" && raw.fragrance.trim()
        ? raw.fragrance.trim()
        : "Natural";
    let image = typeof raw?.image === "string" ? raw.image : "";
    let slug = typeof raw?.slug === "string" ? raw.slug : "";
    const productId = raw?.id ? String(raw.id) : "";

    if (mongoose.Types.ObjectId.isValid(productId)) {
      const dbProduct = await Product.findById(productId).lean();
      if (dbProduct) {
        name = dbProduct.title || name;
        const basePrice = Number(dbProduct.price) || 0;
        const disc = Math.min(
          100,
          Math.max(0, Number(dbProduct.discount) || 0)
        );
        price = Math.round(basePrice - (basePrice * disc) / 100);
        if (dbProduct.fragrance) fragrance = dbProduct.fragrance;
        if (dbProduct.slug) slug = dbProduct.slug;
        if (!image && Array.isArray(dbProduct.images) && dbProduct.images[0]) {
          image = dbProduct.images[0];
        }
      }
    }

    if (!name || price <= 0) {
      return {
        errorStatus: 400,
        errorMessage: "One or more cart items are invalid",
      };
    }

    items.push({
      productId,
      slug,
      name,
      fragrance,
      price,
      qty,
      total: price * qty,
      image,
    });
  }

  const subtotal = items.reduce((sum, it) => sum + it.total, 0);
  const shippingFee = subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;

  let couponCode =
    typeof body.couponCode === "string"
      ? body.couponCode.trim().toUpperCase()
      : "";
  let couponDoc = null;
  let discount = 0;

  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode });
    if (!coupon) {
      return { errorStatus: 400, errorMessage: "Coupon code is invalid" };
    }
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const validFrom = new Date(coupon.validFrom);
    validFrom.setHours(0, 0, 0, 0);
    const validTo = new Date(coupon.validTo);
    validTo.setHours(23, 59, 59, 999);

    if (
      todayStart.getTime() < validFrom.getTime() ||
      Date.now() > validTo.getTime() ||
      coupon.used >= coupon.limit
    ) {
      return {
        errorStatus: 400,
        errorMessage: "Coupon has expired or reached its usage limit",
      };
    }
    if (subtotal < (Number(coupon.minOrder) || 0)) {
      return {
        errorStatus: 400,
        errorMessage: `Minimum order of ₹${coupon.minOrder} required for ${coupon.code}`,
      };
    }

    discount =
      coupon.type === "percent"
        ? Math.round((subtotal * Number(coupon.value || 0)) / 100)
        : Number(coupon.value || 0);
    discount = Math.min(subtotal, Math.max(0, discount));
    couponDoc = coupon;
  } else {
    couponCode = "";
  }

  const totalAmount = Math.max(0, subtotal - discount + shippingFee);

  return {
    customerName,
    customerPhone,
    shippingAddress: { line, city, state, pin },
    items,
    couponCode,
    couponDoc,
    discount,
    subtotal,
    shippingFee,
    totalAmount,
  };
};

/**
 * Persists a verified order in MongoDB, updates coupon usage, and syncs user contact.
 */
const saveOrderDocument = async ({
  user,
  calc,
  paymentMethod,
  paymentStatus,
  status = "Pending",
  razorpayOrderId = "",
  razorpayPaymentId = "",
  razorpaySignature = "",
  notes = "",
  incrementCoupon = true,
}) => {
  if (incrementCoupon && calc.couponDoc) {
    calc.couponDoc.used = Number(calc.couponDoc.used || 0) + 1;
    await calc.couponDoc.save();
  }

  let created = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const orderNo = await getNextOrderNo();
      created = await Order.create({
        orderNo,
        user: user._id,
        customerName: calc.customerName,
        customerEmail: user.email,
        customerPhone: calc.customerPhone,
        shippingAddress: calc.shippingAddress,
        items: calc.items,
        couponCode: calc.couponCode,
        discount: calc.discount,
        subtotal: calc.subtotal,
        shippingFee: calc.shippingFee,
        totalAmount: calc.totalAmount,
        paymentMethod,
        paymentStatus,
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
        notes,
        status,
      });
      break;
    } catch (err) {
      if (err.code !== 11000 || !err.keyPattern?.orderNo || attempt === 2) {
        throw err;
      }
    }
  }

  user.phone = calc.customerPhone;
  user.address = calc.shippingAddress;
  await user.save();

  const safeUser = user.toObject();
  delete safeUser.passwordHash;
  return { created, safeUser };
};

const createRazorpayOrder = async (req, res) => {
  try {
    const { keyId, client } = getRazorpayClient();
    const calc = await prepareOrderCalculation(req.user, req.body);
    if (calc.errorMessage) {
      return res.status(calc.errorStatus || 400).json({
        success: false,
        message: calc.errorMessage,
      });
    }

    if (calc.totalAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Order amount must be greater than ₹0 for online payment",
      });
    }

    const rzpOrder = await client.orders.create({
      amount: Math.round(calc.totalAmount * 100),
      currency: "INR",
      receipt: `dg_${Date.now()}`,
      notes: {
        userId: String(req.user._id),
        customerName: calc.customerName,
        couponCode: calc.couponCode || "",
      },
    });

    return res.status(200).json({
      success: true,
      data: {
        keyId,
        razorpayOrderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        subtotal: calc.subtotal,
        discount: calc.discount,
        shippingFee: calc.shippingFee,
        totalAmount: calc.totalAmount,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.error?.description || err?.message || "Failed to initialize payment order",
    });
  }
};

const verifyRazorpayPayment = async (req, res) => {
  try {
    const { keySecret } = getRazorpayClient();
    const razorpayOrderId =
      typeof req.body.razorpay_order_id === "string"
        ? req.body.razorpay_order_id.trim()
        : "";
    const razorpayPaymentId =
      typeof req.body.razorpay_payment_id === "string"
        ? req.body.razorpay_payment_id.trim()
        : "";
    const razorpaySignature =
      typeof req.body.razorpay_signature === "string"
        ? req.body.razorpay_signature.trim()
        : "";

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: "Incomplete payment details",
      });
    }

    if (!verifyRazorpaySignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature, keySecret })) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    const existing = await Order.findOne({ razorpayOrderId }).lean();
    if (existing) {
      const safeUser = req.user.toObject();
      delete safeUser.passwordHash;
      return res.status(200).json({
        success: true,
        message: "Payment already verified",
        data: existing,
        user: safeUser,
      });
    }

    const calc = await prepareOrderCalculation(req.user, req.body);
    if (calc.errorMessage) {
      return res.status(calc.errorStatus || 400).json({
        success: false,
        message: calc.errorMessage,
      });
    }

    const { created, safeUser } = await saveOrderDocument({
      user: req.user,
      calc,
      paymentMethod: "Razorpay",
      paymentStatus: "Paid",
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    await clearUserCart(req.user._id);

    return res.status(201).json({
      success: true,
      message: "Payment verified and order placed successfully",
      data: created,
      user: safeUser,
      cartCleared: true,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Payment verification failed",
    });
  }
};

const recordCancelledRazorpayOrder = async (req, res) => {
  try {
    const razorpayOrderId =
      typeof req.body.razorpay_order_id === "string"
        ? req.body.razorpay_order_id.trim()
        : "";
    const razorpayPaymentId =
      typeof req.body.razorpay_payment_id === "string"
        ? req.body.razorpay_payment_id.trim()
        : "";
    const paymentStatus =
      req.body.paymentStatus === "Failed" ? "Failed" : "Cancelled";
    const reason =
      typeof req.body.reason === "string" && req.body.reason.trim()
        ? req.body.reason.trim()
        : paymentStatus === "Failed"
          ? "Payment failed during checkout"
          : "Payment cancelled by customer at checkout";

    if (razorpayOrderId) {
      const existing = await Order.findOne({
        razorpayOrderId,
        user: req.user._id,
      }).lean();
      if (existing) {
        return res.status(200).json({
          success: true,
          message: "Order attempt already recorded",
          data: existing,
        });
      }
    }

    const calc = await prepareOrderCalculation(req.user, req.body);
    if (calc.errorMessage) {
      return res.status(calc.errorStatus || 400).json({
        success: false,
        message: calc.errorMessage,
      });
    }

    const { created } = await saveOrderDocument({
      user: req.user,
      calc,
      paymentMethod: "Razorpay",
      paymentStatus,
      status: "Cancelled",
      razorpayOrderId,
      razorpayPaymentId,
      notes: reason,
      incrementCoupon: false,
    });

    return res.status(201).json({
      success: true,
      message: `Order marked as payment ${paymentStatus.toLowerCase()}`,
      data: created,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to record cancelled payment order",
    });
  }
};

const createOrder = async (req, res) => {
  try {
    const calc = await prepareOrderCalculation(req.user, req.body);
    if (calc.errorMessage) {
      return res.status(calc.errorStatus || 400).json({
        success: false,
        message: calc.errorMessage,
      });
    }

    const paymentMethod = ALLOWED_PAYMENT_METHODS.includes(req.body.paymentMethod)
      ? req.body.paymentMethod
      : "COD";

    const { created, safeUser } = await saveOrderDocument({
      user: req.user,
      calc,
      paymentMethod,
      paymentStatus: "Pending",
    });

    await clearUserCart(req.user._id);

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: created,
      user: safeUser,
      cartCleared: true,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to place order",
    });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to load orders",
    });
  }
};

const getMyOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findOne({ _id: id, user: req.user._id }).lean();
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to load order details",
    });
  }
};

const retryOrderRazorpay = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findOne({ _id: id, user: req.user._id });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.paymentStatus === "Paid") {
      return res.status(400).json({
        success: false,
        message: "This order has already been paid",
      });
    }

    const amount = Number(order.totalAmount || 0);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Order amount must be greater than ₹0 for online payment",
      });
    }

    const { keyId, client } = getRazorpayClient();
    const rzpOrder = await client.orders.create({
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `dg_retry_${order.orderNo || "ord"}_${Date.now()}`,
      notes: {
        orderId: String(order._id),
        userId: String(req.user._id),
        customerName: order.customerName || req.user.name || "",
      },
    });

    order.razorpayOrderId = rzpOrder.id;
    await order.save();

    return res.status(200).json({
      success: true,
      data: {
        keyId,
        razorpayOrderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        orderId: order._id,
        orderNo: order.orderNo,
        totalAmount: order.totalAmount,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.error?.description || err?.message || "Failed to start order payment",
    });
  }
};

const verifyExistingOrderPayment = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const { keySecret } = getRazorpayClient();
    const razorpayOrderId =
      typeof req.body.razorpay_order_id === "string"
        ? req.body.razorpay_order_id.trim()
        : "";
    const razorpayPaymentId =
      typeof req.body.razorpay_payment_id === "string"
        ? req.body.razorpay_payment_id.trim()
        : "";
    const razorpaySignature =
      typeof req.body.razorpay_signature === "string"
        ? req.body.razorpay_signature.trim()
        : "";

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: "Incomplete payment details",
      });
    }

    if (!verifyRazorpaySignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature, keySecret })) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    const order = await Order.findOne({ _id: id, user: req.user._id });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.paymentStatus === "Paid") {
      return res.status(200).json({
        success: true,
        message: "Payment already verified",
        data: order,
      });
    }

    if (order.couponCode) {
      await Coupon.updateOne({ code: order.couponCode }, { $inc: { used: 1 } });
    }

    order.paymentMethod = "Razorpay";
    order.paymentStatus = "Paid";
    order.status = "Pending";
    order.razorpayOrderId = razorpayOrderId;
    order.razorpayPaymentId = razorpayPaymentId;
    order.razorpaySignature = razorpaySignature;
    order.notes = "";

    const updated = await order.save();
    await clearUserCart(req.user._id);

    return res.status(200).json({
      success: true,
      message: "Payment verified and order placed successfully",
      data: updated,
      cartCleared: true,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Payment verification failed",
    });
  }
};

const updateExistingOrderPaymentAttempt = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findOne({ _id: id, user: req.user._id });
    if (!order || order.paymentStatus === "Paid") {
      return res.status(200).json({
        success: true,
        data: order || null,
      });
    }

    const paymentStatus = req.body.paymentStatus === "Failed" ? "Failed" : "Cancelled";
    const paymentId =
      typeof req.body.razorpay_payment_id === "string"
        ? req.body.razorpay_payment_id.trim()
        : "";
    const reason =
      typeof req.body.reason === "string" && req.body.reason.trim()
        ? req.body.reason.trim()
        : paymentStatus === "Failed"
          ? "Payment failed during checkout"
          : "Payment cancelled by customer at checkout";

    order.paymentStatus = paymentStatus;
    order.status = "Cancelled";
    if (paymentId) order.razorpayPaymentId = paymentId;
    order.notes = reason;

    const updated = await order.save();
    return res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to update payment status",
    });
  }
};

/* ---------------- Admin Order Controllers ---------------- */

const getOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    const stats = orders.reduce(
      (acc, o) => {
        const st = o.status || "Pending";
        acc.total += 1;
        if (st === "Delivered") acc.delivered += 1;
        else if (st === "Processing" || st === "Shipped" || st === "Out for Delivery") acc.processing += 1;
        else if (st === "Pending") acc.pending += 1;
        else if (st === "Cancelled") acc.cancelled += 1;
        return acc;
      },
      { total: 0, delivered: 0, processing: 0, pending: 0, cancelled: 0 }
    );

    return res.status(200).json({
      success: true,
      data: orders,
      stats,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to fetch orders",
    });
  }
};

const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (
      typeof req.body.status === "string" &&
      ALLOWED_ORDER_STATUSES.includes(req.body.status)
    ) {
      order.status = req.body.status;
      if (order.status === "Delivered" && order.paymentMethod === "COD") {
        order.paymentStatus = "Paid";
      }
    }

    if (typeof req.body.notes === "string") {
      order.notes = req.body.notes;
    }

    if (typeof req.body.shippedDate === "string") {
      order.shippedDate = req.body.shippedDate.trim();
    }

    if (typeof req.body.expectedDeliveryDate === "string") {
      order.expectedDeliveryDate = req.body.expectedDeliveryDate.trim();
    }

    if (typeof req.body.currentCourierHub === "string") {
      order.currentCourierHub = req.body.currentCourierHub.trim();
    }

    if (typeof req.body.postalId === "string") {
      order.postalId = req.body.postalId.trim();
    }

    if (Array.isArray(req.body.nearestHubs)) {
      order.nearestHubs = req.body.nearestHubs
        .map((h) => {
          if (typeof h === "string") {
            const location = h.trim();
            return location ? { location, date: "" } : null;
          }
          if (h && typeof h === "object") {
            const location = typeof h.location === "string" ? h.location.trim() : "";
            const date = typeof h.date === "string" ? h.date.trim() : "";
            return location ? { location, date } : null;
          }
          return null;
        })
        .filter(Boolean);
    }

    if (typeof req.body.deliveryDate === "string") {
      order.deliveryDate = req.body.deliveryDate.trim();
    }

    if (typeof req.body.agentNo === "string") {
      order.agentNo = req.body.agentNo.trim();
    }

    if (typeof req.body.agentNumber === "string") {
      order.agentNumber = req.body.agentNumber.trim();
    }

    if (order.status === "Shipped" && !order.shippedDate) {
      order.shippedDate = new Date().toISOString().slice(0, 10);
    }

    if (order.status === "Out for Delivery" && !order.deliveryDate) {
      order.deliveryDate = "Today";
    }

    const updated = await order.save();
    return res.status(200).json({
      success: true,
      message: "Order updated successfully",
      data: updated,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to update order",
    });
  }
};

const bulkUpdateOrderStatus = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];
    const status = typeof req.body.status === "string" ? req.body.status : "";

    if (ids.length === 0 || !ALLOWED_ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Valid order IDs and status are required",
      });
    }

    await Order.updateMany({ _id: { $in: ids } }, { $set: { status } });
    if (status === "Delivered") {
      await Order.updateMany(
        { _id: { $in: ids }, paymentMethod: "COD" },
        { $set: { paymentStatus: "Paid" } }
      );
    }

    return res.status(200).json({
      success: true,
      message: `${ids.length} order(s) updated`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to bulk update orders",
    });
  }
};

const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const deleted = await Order.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to delete order",
    });
  }
};

const bulkDeleteOrders = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];

    if (ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Valid order IDs are required",
      });
    }

    await Order.deleteMany({ _id: { $in: ids } });
    return res.status(200).json({
      success: true,
      message: `${ids.length} order(s) deleted`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to delete orders",
    });
  }
};

module.exports = {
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
};
