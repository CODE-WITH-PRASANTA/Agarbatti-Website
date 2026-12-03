const mongoose = require("mongoose");
const Coupon = require("../models/Coupon");

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseDateValue = (raw) => {
  if (raw instanceof Date) return raw;
  if (typeof raw === "number" || typeof raw === "string") {
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
};

const startOfDayTs = (ts) => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

const addDaysTs = (ts, days) => {
  const d = new Date(ts);
  d.setDate(d.getDate() + days);
  return d.getTime();
};

const endOfDayTs = (ts) => addDaysTs(startOfDayTs(ts), 1) - 1;

const computeCouponStatus = (c, todayTs) => {
  const validToTs = startOfDayTs(new Date(c.validTo).getTime());
  if (validToTs < todayTs || c.used >= c.limit) return "Expired";
  if (c.used / c.limit >= 0.8) return "Limited";
  return "Active";
};

const matchesDateFilter = (c, { datePreset, from, to }, todayTs) => {
  const validFromTs = startOfDayTs(new Date(c.validFrom).getTime());
  const validToEndTs = endOfDayTs(new Date(c.validTo).getTime());
  const validToDayTs = startOfDayTs(new Date(c.validTo).getTime());

  if (datePreset === "today") {
    return validFromTs <= endOfDayTs(todayTs) && validToEndTs >= todayTs;
  }
  if (datePreset === "exp7") {
    return validToDayTs >= todayTs && validToDayTs <= addDaysTs(todayTs, 7);
  }
  if (datePreset === "exp30") {
    return validToDayTs >= todayTs && validToDayTs <= addDaysTs(todayTs, 30);
  }
  if (from || to) {
    const fromTs = from ? new Date(`${from}T00:00:00`).getTime() : -Infinity;
    const toTs = to ? endOfDayTs(new Date(`${to}T00:00:00`).getTime()) : Infinity;
    if (Number.isNaN(fromTs) || Number.isNaN(toTs)) return true;
    let lo = fromTs;
    let hi = toTs;
    if (from && to && lo > hi) {
      lo = new Date(`${to}T00:00:00`).getTime();
      hi = endOfDayTs(new Date(`${from}T00:00:00`).getTime());
    }
    return validFromTs <= hi && validToEndTs >= lo;
  }
  return true;
};

const getCoupons = async (req, res) => {
  try {
    const todayTs = startOfDayTs(Date.now());
    const allCoupons = await Coupon.find().sort({ createdAt: -1 });

    const stats = allCoupons.reduce(
      (acc, c) => {
        const st = computeCouponStatus(c, todayTs);
        acc.total += 1;
        if (st === "Expired") acc.expired += 1;
        else acc.active += 1;
        acc.used += Number(c.used) || 0;
        return acc;
      },
      { total: 0, active: 0, expired: 0, used: 0 }
    );

    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";
    const status =
      typeof req.query.status === "string" ? req.query.status.trim() : "";
    const type =
      typeof req.query.type === "string" ? req.query.type.trim() : "";
    const datePreset =
      typeof req.query.datePreset === "string" ? req.query.datePreset.trim() : "all";
    const from =
      typeof req.query.from === "string" ? req.query.from.trim() : "";
    const to =
      typeof req.query.to === "string" ? req.query.to.trim() : "";

    const searchRegex = search ? new RegExp(escapeRegex(search), "i") : null;

    const filtered = allCoupons.filter((c) => {
      if (type && (type === "percent" || type === "flat") && c.type !== type) {
        return false;
      }
      if (
        status &&
        (status === "Active" || status === "Limited" || status === "Expired") &&
        computeCouponStatus(c, todayTs) !== status
      ) {
        return false;
      }
      if (
        searchRegex &&
        !(
          searchRegex.test(c.code || "") ||
          searchRegex.test(c.title || "") ||
          searchRegex.test(c.description || "")
        )
      ) {
        return false;
      }
      if (!matchesDateFilter(c, { datePreset, from, to }, todayTs)) {
        return false;
      }
      return true;
    });

    return res.status(200).json({
      success: true,
      data: filtered,
      stats,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch coupons",
    });
  }
};

const createCoupon = async (req, res) => {
  try {
    const code =
      typeof req.body.code === "string" ? req.body.code.trim().toUpperCase() : "";
    const title =
      typeof req.body.title === "string" ? req.body.title.trim() : "";
    const description =
      typeof req.body.description === "string" ? req.body.description.trim() : "";
    const type = req.body.type;
    const value = Number(req.body.value);
    const minOrder =
      req.body.minOrder === undefined || req.body.minOrder === ""
        ? 0
        : Number(req.body.minOrder);
    const limit = Number(req.body.limit);
    const validFrom = parseDateValue(req.body.validFrom);
    const validTo = parseDateValue(req.body.validTo);

    if (!/^[A-Z0-9]{3,15}$/.test(code)) {
      return res.status(400).json({
        success: false,
        message: "Coupon code must be 3-15 letters or numbers",
      });
    }
    if (title.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Title must be at least 3 characters",
      });
    }
    if (type !== "percent" && type !== "flat") {
      return res.status(400).json({
        success: false,
        message: "Discount type must be percent or flat",
      });
    }
    if (!Number.isFinite(value) || value <= 0) {
      return res.status(400).json({
        success: false,
        message: "Discount value must be greater than 0",
      });
    }
    if (type === "percent" && value > 100) {
      return res.status(400).json({
        success: false,
        message: "Percentage discount cannot exceed 100",
      });
    }
    if (!Number.isFinite(minOrder) || minOrder < 0) {
      return res.status(400).json({
        success: false,
        message: "Minimum order must be 0 or more",
      });
    }
    if (!Number.isInteger(limit) || limit < 1) {
      return res.status(400).json({
        success: false,
        message: "Usage limit must be a whole number of at least 1",
      });
    }
    if (!validFrom || !validTo) {
      return res.status(400).json({
        success: false,
        message: "Valid start and end dates are required",
      });
    }
    if (validTo.getTime() < validFrom.getTime()) {
      return res.status(400).json({
        success: false,
        message: "Valid to date cannot be before valid from date",
      });
    }

    const existing = await Coupon.findOne({ code });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Coupon code already exists",
      });
    }

    const coupon = await Coupon.create({
      code,
      title,
      description,
      type,
      value,
      minOrder,
      limit,
      validFrom,
      validTo,
    });

    return res.status(201).json({
      success: true,
      message: "Coupon created successfully",
      data: coupon,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Coupon code already exists",
      });
    }
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to create coupon",
    });
  }
};

const updateCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon ID",
      });
    }

    const coupon = await Coupon.findById(id);
    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      });
    }

    if (typeof req.body.code === "string") {
      const nextCode = req.body.code.trim().toUpperCase();
      if (!/^[A-Z0-9]{3,15}$/.test(nextCode)) {
        return res.status(400).json({
          success: false,
          message: "Coupon code must be 3-15 letters or numbers",
        });
      }
      const duplicate = await Coupon.findOne({
        _id: { $ne: id },
        code: nextCode,
      });
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Coupon code already exists",
        });
      }
      coupon.code = nextCode;
    }

    if (typeof req.body.title === "string") {
      const nextTitle = req.body.title.trim();
      if (nextTitle.length < 3) {
        return res.status(400).json({
          success: false,
          message: "Title must be at least 3 characters",
        });
      }
      coupon.title = nextTitle;
    }

    if (typeof req.body.description === "string") {
      coupon.description = req.body.description.trim();
    }

    const nextType =
      req.body.type !== undefined ? req.body.type : coupon.type;
    if (nextType !== "percent" && nextType !== "flat") {
      return res.status(400).json({
        success: false,
        message: "Discount type must be percent or flat",
      });
    }
    coupon.type = nextType;

    const nextValue =
      req.body.value !== undefined ? Number(req.body.value) : coupon.value;
    if (!Number.isFinite(nextValue) || nextValue <= 0) {
      return res.status(400).json({
        success: false,
        message: "Discount value must be greater than 0",
      });
    }
    if (nextType === "percent" && nextValue > 100) {
      return res.status(400).json({
        success: false,
        message: "Percentage discount cannot exceed 100",
      });
    }
    coupon.value = nextValue;

    if (req.body.minOrder !== undefined) {
      const minOrder = Number(req.body.minOrder);
      if (!Number.isFinite(minOrder) || minOrder < 0) {
        return res.status(400).json({
          success: false,
          message: "Minimum order must be 0 or more",
        });
      }
      coupon.minOrder = minOrder;
    }

    if (req.body.limit !== undefined) {
      const limit = Number(req.body.limit);
      if (!Number.isInteger(limit) || limit < 1) {
        return res.status(400).json({
          success: false,
          message: "Usage limit must be a whole number of at least 1",
        });
      }
      if (limit < coupon.used) {
        return res.status(400).json({
          success: false,
          message: `Usage limit cannot be less than already used (${coupon.used})`,
        });
      }
      coupon.limit = limit;
    }

    const nextFrom =
      req.body.validFrom !== undefined
        ? parseDateValue(req.body.validFrom)
        : coupon.validFrom;
    const nextTo =
      req.body.validTo !== undefined
        ? parseDateValue(req.body.validTo)
        : coupon.validTo;

    if (!nextFrom || !nextTo) {
      return res.status(400).json({
        success: false,
        message: "Valid start and end dates are required",
      });
    }
    if (nextTo.getTime() < nextFrom.getTime()) {
      return res.status(400).json({
        success: false,
        message: "Valid to date cannot be before valid from date",
      });
    }
    coupon.validFrom = nextFrom;
    coupon.validTo = nextTo;

    const updated = await coupon.save();
    return res.status(200).json({
      success: true,
      message: "Coupon updated successfully",
      data: updated,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Coupon code already exists",
      });
    }
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to update coupon",
    });
  }
};

const deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon ID",
      });
    }

    const deleted = await Coupon.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Coupon deleted successfully",
      data: deleted,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to delete coupon",
    });
  }
};

const bulkExpireCoupons = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];

    if (ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid coupon IDs provided",
      });
    }

    const yesterday = new Date();
    yesterday.setHours(0, 0, 0, 0);
    yesterday.setDate(yesterday.getDate() - 1);

    const targets = await Coupon.find({ _id: { $in: ids } });
    await Promise.all(
      targets.map((c) => {
        c.validTo = yesterday;
        if (c.validFrom.getTime() > yesterday.getTime()) {
          c.validFrom = yesterday;
        }
        return c.save();
      })
    );

    const updated = await Coupon.find({ _id: { $in: ids } });
    return res.status(200).json({
      success: true,
      message: `Expired ${updated.length} coupon(s)`,
      data: updated,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to expire coupons",
    });
  }
};

const bulkDeleteCoupons = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];

    if (ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid coupon IDs provided",
      });
    }

    await Coupon.deleteMany({ _id: { $in: ids } });
    return res.status(200).json({
      success: true,
      message: `Deleted ${ids.length} coupon(s)`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to delete coupons",
    });
  }
};

module.exports = {
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  bulkExpireCoupons,
  bulkDeleteCoupons,
};
