const mongoose = require("mongoose");
const Enquiry = require("../models/Enquiry");
const { ENQUIRY_CATEGORIES, ENQUIRY_STATUSES } = Enquiry;

const DAY_MS = 86400000;

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const startOfDayTs = (ts) => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

const parseInputDateTs = (raw, end = false) => {
  if (!raw || typeof raw !== "string") return null;
  const d = new Date(`${raw}T${end ? "23:59:59.999" : "00:00:00"}`);
  const ts = d.getTime();
  return Number.isNaN(ts) ? null : ts;
};

const dateRangeBounds = (preset, from, to, nowTs) => {
  const todayStart = startOfDayTs(nowTs);
  if (preset === "today") return [todayStart, Infinity];
  if (preset === "yesterday") return [todayStart - DAY_MS, todayStart];
  if (preset === "7" || preset === "30") {
    return [nowTs - Number(preset) * DAY_MS, Infinity];
  }
  if (preset === "custom" && (from || to)) {
    let lo = from ? parseInputDateTs(from, false) ?? 0 : 0;
    let hi = to ? parseInputDateTs(to, true) ?? Infinity : Infinity;
    if (from && to && lo > hi) {
      lo = parseInputDateTs(to, false) ?? 0;
      hi = parseInputDateTs(from, true) ?? Infinity;
    }
    return [lo, hi];
  }
  return [0, Infinity];
};

const createEnquiry = async (req, res) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email =
      typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const mobile =
      typeof req.body.mobile === "string" ? req.body.mobile.trim() : "";
    const subject =
      typeof req.body.subject === "string" ? req.body.subject.trim() : "";
    const message =
      typeof req.body.message === "string" ? req.body.message.trim() : "";
    const category = ENQUIRY_CATEGORIES.includes(req.body.category)
      ? req.body.category
      : "Other";

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Please enter your name",
      });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }
    if (!subject) {
      return res.status(400).json({
        success: false,
        message: "Please enter a subject",
      });
    }
    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Please write your message",
      });
    }

    let created = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const last = await Enquiry.findOne()
          .sort({ enquiryNo: -1 })
          .select("enquiryNo")
          .lean();
        const enquiryNo = (Number(last?.enquiryNo) || 0) + 1;
        created = await Enquiry.create({
          enquiryNo,
          name,
          email,
          mobile,
          subject,
          message,
          category,
          status: "Pending",
          reply: "",
        });
        break;
      } catch (err) {
        if (err.code !== 11000 || attempt === 2) throw err;
      }
    }

    return res.status(201).json({
      success: true,
      message: "Thank you! Your message has been sent.",
      data: created,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to submit enquiry",
    });
  }
};

const getEnquiries = async (req, res) => {
  try {
    const nowTs = Date.now();
    const todayStart = startOfDayTs(nowTs);

    const rangeRaw =
      typeof req.query.range === "string" ? req.query.range.trim() : "";
    const rangeDays = Number(rangeRaw);
    const cutoffTs =
      rangeRaw && rangeRaw !== "all" && Number.isFinite(rangeDays) && rangeDays > 0
        ? nowTs - rangeDays * DAY_MS
        : 0;

    const allEnquiries = await Enquiry.find().sort({ createdAt: -1 }).lean();
    const inRange = allEnquiries.filter((e) => {
      const ts = e.createdAt ? new Date(e.createdAt).getTime() : 0;
      return ts >= cutoffTs;
    });

    const stats = inRange.reduce(
      (acc, e) => {
        const ts = e.createdAt ? new Date(e.createdAt).getTime() : 0;
        acc.total += 1;
        if (e.status === "Resolved") acc.resolved += 1;
        if (e.status === "Pending") acc.pending += 1;
        if (ts >= todayStart) acc.today += 1;
        return acc;
      },
      { total: 0, resolved: 0, pending: 0, today: 0 }
    );

    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";
    const status =
      typeof req.query.status === "string" ? req.query.status.trim() : "";
    const category =
      typeof req.query.category === "string" ? req.query.category.trim() : "";
    const datePreset =
      typeof req.query.datePreset === "string"
        ? req.query.datePreset.trim()
        : "all";
    const from = typeof req.query.from === "string" ? req.query.from.trim() : "";
    const to = typeof req.query.to === "string" ? req.query.to.trim() : "";

    const searchRegex = search ? new RegExp(escapeRegex(search), "i") : null;
    const [loTs, hiTs] = dateRangeBounds(datePreset, from, to, nowTs);

    const filtered = inRange.filter((e) => {
      if (status && ENQUIRY_STATUSES.includes(status) && e.status !== status) {
        return false;
      }
      if (
        category &&
        ENQUIRY_CATEGORIES.includes(category) &&
        e.category !== category
      ) {
        return false;
      }
      const ts = e.createdAt ? new Date(e.createdAt).getTime() : 0;
      if (ts < loTs || ts >= hiTs) {
        return false;
      }
      if (
        searchRegex &&
        !(
          searchRegex.test(e.name || "") ||
          searchRegex.test(e.email || "") ||
          searchRegex.test(e.mobile || "") ||
          searchRegex.test(e.subject || "")
        )
      ) {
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
      message: err.message || "Failed to fetch enquiries",
    });
  }
};

const updateEnquiry = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID",
      });
    }

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found",
      });
    }

    if (typeof req.body.subject === "string") {
      const nextSubject = req.body.subject.trim();
      if (nextSubject.length < 3) {
        return res.status(400).json({
          success: false,
          message: "Subject must be at least 3 characters",
        });
      }
      enquiry.subject = nextSubject;
    }

    if (req.body.category !== undefined) {
      if (!ENQUIRY_CATEGORIES.includes(req.body.category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category",
        });
      }
      enquiry.category = req.body.category;
    }

    if (req.body.status !== undefined) {
      if (!ENQUIRY_STATUSES.includes(req.body.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status",
        });
      }
      enquiry.status = req.body.status;
    }

    if (typeof req.body.reply === "string") {
      enquiry.reply = req.body.reply;
    }

    const updated = await enquiry.save();
    return res.status(200).json({
      success: true,
      message: "Enquiry updated successfully",
      data: updated,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to update enquiry",
    });
  }
};

const bulkUpdateEnquiryStatus = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];
    const status = req.body.status;

    if (ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid enquiry IDs provided",
      });
    }
    if (!ENQUIRY_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    await Enquiry.updateMany({ _id: { $in: ids } }, { $set: { status } });
    return res.status(200).json({
      success: true,
      message: `Updated ${ids.length} enquir${ids.length > 1 ? "ies" : "y"}`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to update enquiries",
    });
  }
};

const deleteEnquiry = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID",
      });
    }

    const deleted = await Enquiry.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Enquiry deleted successfully",
      data: deleted,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to delete enquiry",
    });
  }
};

const bulkDeleteEnquiries = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];

    if (ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid enquiry IDs provided",
      });
    }

    await Enquiry.deleteMany({ _id: { $in: ids } });
    return res.status(200).json({
      success: true,
      message: `Deleted ${ids.length} enquir${ids.length > 1 ? "ies" : "y"}`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to delete enquiries",
    });
  }
};

module.exports = {
  createEnquiry,
  getEnquiries,
  updateEnquiry,
  bulkUpdateEnquiryStatus,
  deleteEnquiry,
  bulkDeleteEnquiries,
};
