const crypto = require("crypto");
const mongoose = require("mongoose");
const User = require("../models/User");
const { USER_ROLES, USER_STATUSES } = User;

const DAY_MS = 86400000;

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const startOfDayTs = (ts) => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
};

const sanitizeUser = (doc) => {
  const obj = doc && typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  delete obj.passwordHash;
  return obj;
};

const getNextUserNo = async () => {
  const last = await User.findOne({ userNo: { $exists: true } })
    .sort({ userNo: -1 })
    .select("userNo")
    .lean();
  return (Number(last?.userNo) || 0) + 1;
};

const getUsers = async (req, res) => {
  try {
    const nowTs = Date.now();
    const todayStart = startOfDayTs(nowTs);

    const allUsers = await User.find().sort({ createdAt: -1 }).lean();

    const stats = allUsers.reduce(
      (acc, u) => {
        const st = u.status || "Active";
        const rl = u.role || "Customer";
        acc.total += 1;
        if (st === "Active") acc.active += 1;
        if (rl === "Admin") acc.admins += 1;
        if (st === "Blocked") acc.blocked += 1;
        return acc;
      },
      { total: 0, active: 0, admins: 0, blocked: 0 }
    );

    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";
    const role = typeof req.query.role === "string" ? req.query.role.trim() : "";
    const status =
      typeof req.query.status === "string" ? req.query.status.trim() : "";
    const time = typeof req.query.time === "string" ? req.query.time.trim() : "all";
    const sortKey =
      req.query.sortKey === "lastLogin" ? "lastLogin" : "joinedAt";
    const sortDir = req.query.sortDir === "asc" ? 1 : -1;

    let cutoffTs = 0;
    if (time === "today") cutoffTs = todayStart;
    else if (time && time !== "all") {
      const days = Number(time);
      if (Number.isFinite(days) && days > 0) cutoffTs = nowTs - days * DAY_MS;
    }

    const searchRegex = search ? new RegExp(escapeRegex(search), "i") : null;
    const digits = search.replace(/\D/g, "");

    const filtered = allUsers
      .filter((u) => {
        const rl = u.role || "Customer";
        const st = u.status || "Active";
        const joinedTs = u.createdAt ? new Date(u.createdAt).getTime() : 0;

        if (role && USER_ROLES.includes(role) && rl !== role) return false;
        if (status && USER_STATUSES.includes(status) && st !== status) return false;
        if (cutoffTs && joinedTs < cutoffTs) return false;

        if (search) {
          const hit =
            (searchRegex &&
              (searchRegex.test(u.name || "") || searchRegex.test(u.email || ""))) ||
            (digits.length > 0 && String(u.phone || "").includes(digits));
          if (!hit) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const valA =
          sortKey === "lastLogin"
            ? a.lastLoginAt
              ? new Date(a.lastLoginAt).getTime()
              : 0
            : a.createdAt
              ? new Date(a.createdAt).getTime()
              : 0;
        const valB =
          sortKey === "lastLogin"
            ? b.lastLoginAt
              ? new Date(b.lastLoginAt).getTime()
              : 0
            : b.createdAt
              ? new Date(b.createdAt).getTime()
              : 0;
        return (valA - valB) * sortDir;
      })
      .map(sanitizeUser);

    return res.status(200).json({
      success: true,
      data: filtered,
      stats,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to fetch users",
    });
  }
};

const createUser = async (req, res) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email =
      typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const phone =
      typeof req.body.mobile === "string"
        ? req.body.mobile.trim()
        : typeof req.body.phone === "string"
          ? req.body.phone.trim()
          : "";
    const role = USER_ROLES.includes(req.body.role) ? req.body.role : "Customer";
    const status = USER_STATUSES.includes(req.body.status)
      ? req.body.status
      : "Active";
    const password =
      typeof req.body.password === "string" ? req.body.password : "";

    if (name.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Please enter the full name",
      });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address",
      });
    }
    if (phone && !/^\d{10}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a 10-digit mobile number",
      });
    }
    if (password && password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "This email is already in use",
      });
    }

    let created = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const userNo = await getNextUserNo();
        created = await User.create({
          userNo,
          name,
          email,
          phone,
          role,
          status,
          provider: "local",
          passwordHash: password ? hashPassword(password) : "",
          address: { line: "", city: "", state: "", pin: "" },
          lastLoginAt: null,
        });
        break;
      } catch (err) {
        if (err.code !== 11000 || !err.keyPattern?.userNo || attempt === 2) throw err;
      }
    }

    return res.status(201).json({
      success: true,
      message: "User added successfully",
      data: sanitizeUser(created),
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This email is already in use",
      });
    }
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to add user",
    });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (typeof req.body.name === "string") {
      const nextName = req.body.name.trim();
      if (nextName.length < 2) {
        return res.status(400).json({
          success: false,
          message: "Please enter the full name",
        });
      }
      user.name = nextName;
    }

    if (typeof req.body.email === "string") {
      const nextEmail = req.body.email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid email address",
        });
      }
      const duplicate = await User.findOne({ _id: { $ne: id }, email: nextEmail });
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "This email is already in use",
        });
      }
      user.email = nextEmail;
    }

    if (req.body.mobile !== undefined || req.body.phone !== undefined) {
      const rawPhone =
        typeof req.body.mobile === "string"
          ? req.body.mobile.trim()
          : typeof req.body.phone === "string"
            ? req.body.phone.trim()
            : "";
      if (rawPhone && !/^\d{10}$/.test(rawPhone)) {
        return res.status(400).json({
          success: false,
          message: "Enter a 10-digit mobile number",
        });
      }
      user.phone = rawPhone;
    }

    if (req.body.role !== undefined) {
      if (!USER_ROLES.includes(req.body.role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user role",
        });
      }
      user.role = req.body.role;
    }

    if (req.body.status !== undefined) {
      if (!USER_STATUSES.includes(req.body.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user status",
        });
      }
      user.status = req.body.status;
    }

    if (typeof req.body.password === "string" && req.body.password.length > 0) {
      if (req.body.password.length < 6) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 6 characters",
        });
      }
      user.passwordHash = hashPassword(req.body.password);
    }

    const updated = await user.save();
    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: sanitizeUser(updated),
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This email is already in use",
      });
    }
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to update user",
    });
  }
};

const bulkUpdateUserStatus = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];
    const status = req.body.status;

    if (ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid user IDs provided",
      });
    }
    if (!USER_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user status",
      });
    }

    await User.updateMany({ _id: { $in: ids } }, { $set: { status } });
    return res.status(200).json({
      success: true,
      message: `Updated ${ids.length} user(s)`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to update users",
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
      data: sanitizeUser(deleted),
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to delete user",
    });
  }
};

const bulkDeleteUsers = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];

    if (ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid user IDs provided",
      });
    }

    await User.deleteMany({ _id: { $in: ids } });
    return res.status(200).json({
      success: true,
      message: `Deleted ${ids.length} user(s)`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to delete users",
    });
  }
};

module.exports = {
  getUsers,
  createUser,
  updateUser,
  bulkUpdateUserStatus,
  deleteUser,
  bulkDeleteUsers,
};
