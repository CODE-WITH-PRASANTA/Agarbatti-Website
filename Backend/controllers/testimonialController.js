const mongoose = require("mongoose");
const Testimonial = require("../models/Testimonial");

const submitTestimonial = async (req, res) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email =
      typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const location =
      typeof req.body.location === "string" ? req.body.location.trim() : "";
    const message =
      typeof req.body.message === "string" ? req.body.message.trim() : "";
    const rating = Number(req.body.rating);

    if (name.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Please enter your name",
      });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }
    if (!location) {
      return res.status(400).json({
        success: false,
        message: "Please enter your location",
      });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Please select a rating between 1 and 5",
      });
    }
    if (message.length < 10) {
      return res.status(400).json({
        success: false,
        message: "Please write at least 10 characters",
      });
    }

    const created = await Testimonial.create({
      name,
      email,
      location,
      rating,
      message,
      status: "Draft",
      publishedAt: null,
    });

    return res.status(201).json({
      success: true,
      message: "Thank you! Your review has been saved and will appear once published.",
      data: created,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to submit review",
    });
  }
};

const getTestimonials = async (req, res) => {
  try {
    const filter = {};
    const statusParam = typeof req.query.status === "string" ? req.query.status : "";
    if (statusParam === "Draft" || statusParam === "Published") {
      filter.status = statusParam;
    }

    let query = Testimonial.find(filter);
    if (statusParam === "Published") {
      query = query.select("-email").sort({ publishedAt: -1, createdAt: -1 });
    } else {
      query = query.sort({ createdAt: -1 });
    }

    const testimonials = await query.lean();
    return res.status(200).json({
      success: true,
      data: testimonials,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to fetch testimonials",
    });
  }
};

const toggleTestimonialStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid testimonial ID",
      });
    }

    const item = await Testimonial.findById(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found",
      });
    }

    const nextStatus =
      req.body.status === "Draft" || req.body.status === "Published"
        ? req.body.status
        : item.status === "Published"
          ? "Draft"
          : "Published";

    item.status = nextStatus;
    if (nextStatus === "Published") {
      item.publishedAt = item.publishedAt || new Date();
    }
    await item.save();

    return res.status(200).json({
      success: true,
      message: `Testimonial marked as ${nextStatus}`,
      data: item,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to update testimonial status",
    });
  }
};

const bulkUpdateTestimonialStatus = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];
    const status = req.body.status;

    if (ids.length === 0 || (status !== "Draft" && status !== "Published")) {
      return res.status(400).json({
        success: false,
        message: "Valid testimonial IDs and status are required",
      });
    }

    const update = { status };
    if (status === "Published") {
      update.publishedAt = new Date();
    }
    await Testimonial.updateMany({ _id: { $in: ids } }, { $set: update });

    return res.status(200).json({
      success: true,
      message: `${ids.length} testimonial(s) updated to ${status}`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to bulk update testimonials",
    });
  }
};

const deleteTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid testimonial ID",
      });
    }

    const deleted = await Testimonial.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Testimonial deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to delete testimonial",
    });
  }
};

const bulkDeleteTestimonials = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];

    if (ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Valid testimonial IDs are required",
      });
    }

    await Testimonial.deleteMany({ _id: { $in: ids } });
    return res.status(200).json({
      success: true,
      message: `${ids.length} testimonial(s) deleted`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to delete testimonials",
    });
  }
};

module.exports = {
  submitTestimonial,
  getTestimonials,
  toggleTestimonialStatus,
  bulkUpdateTestimonialStatus,
  deleteTestimonial,
  bulkDeleteTestimonials,
};
