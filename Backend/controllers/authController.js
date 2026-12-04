const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const { OAuth2Client } = require("google-auth-library");

const removeLocalAvatarFile = (avatarPath) => {
  if (typeof avatarPath !== "string" || !avatarPath.startsWith("/uploads/avatars/")) {
    return;
  }
  const filePath = path.join(__dirname, "..", avatarPath.replace(/^\/+/, ""));
  fs.unlink(filePath, () => {});
};
const User = require("../models/User");
const {
  setAuthCookie,
  clearAuthCookie,
} = require("../middleware/authMiddleware");
const { sendPasswordOtpEmail } = require("../utils/mailer");

const getGoogleClientId = () => (process.env.GOOGLE_CLIENT_ID || "").trim();

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
};

const verifyPassword = (password, storedHash) => {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
};

const sanitizeUser = (doc) => {
  const obj = doc && typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  delete obj.passwordHash;
  delete obj.passwordOtpHash;
  delete obj.passwordOtpExpiresAt;
  delete obj.passwordOtpVerified;
  delete obj.passwordOtpAttempts;
  return obj;
};

const hashOtp = (otp) => {
  const secret = (process.env.JWT_SECRET || "devguru_otp_secret").trim();
  return crypto.createHmac("sha256", secret).update(String(otp)).digest("hex");
};

const getNextUserNo = async () => {
  const last = await User.findOne({ userNo: { $exists: true } })
    .sort({ userNo: -1 })
    .select("userNo")
    .lean();
  return (Number(last?.userNo) || 0) + 1;
};

const syncLegacyAddress = async (user) => {
  if (
    (!Array.isArray(user.addresses) || user.addresses.length === 0) &&
    user.address &&
    user.address.line &&
    user.address.city &&
    user.address.state &&
    user.address.pin
  ) {
    user.addresses = [
      {
        label: "Home",
        name: user.name || "",
        phone: user.phone || "",
        line: user.address.line,
        city: user.address.city,
        state: user.address.state,
        pin: user.address.pin,
        isDefault: true,
      },
    ];
    await user.save();
  }
  return user;
};

const registerUser = async (req, res) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email =
      typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const phone =
      typeof req.body.phone === "string" ? req.body.phone.trim() : "";
    const password =
      typeof req.body.password === "string" ? req.body.password : "";

    if (name.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Please enter your full name",
      });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address",
      });
    }
    if (phone && !/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit mobile number",
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Please sign in.",
      });
    }

    let user = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const userNo = await getNextUserNo();
        user = await User.create({
          userNo,
          name,
          email,
          phone,
          passwordHash: hashPassword(password),
          provider: "local",
          role: "Customer",
          status: "Active",
          address: { line: "", city: "", state: "", pin: "" },
          lastLoginAt: new Date(),
        });
        break;
      } catch (err) {
        if (err.code !== 11000 || !err.keyPattern?.userNo || attempt === 2) throw err;
      }
    }

    setAuthCookie(res, user);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: sanitizeUser(user),
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to create account",
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const email =
      typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password =
      typeof req.body.password === "string" ? req.body.password : "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address",
      });
    }
    if (!password) {
      return res.status(400).json({
        success: false,
        message: "Please enter your password",
      });
    }

    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }
    if (!user.passwordHash) {
      return res.status(400).json({
        success: false,
        message: "This account uses Google Sign-In. Please click Continue with Google.",
      });
    }
    if (!verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }
    if (user.status === "Blocked") {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked. Please contact support.",
      });
    }

    user.lastLoginAt = new Date();
    await user.save();

    setAuthCookie(res, user);

    return res.status(200).json({
      success: true,
      message: "Signed in successfully",
      data: sanitizeUser(user),
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to sign in",
    });
  }
};

const googleLogin = async (req, res) => {
  try {
    const clientId = getGoogleClientId();
    if (!clientId || clientId === "YOUR_GOOGLE_CLIENT_ID") {
      return res.status(500).json({
        success: false,
        message: "GOOGLE_CLIENT_ID is not configured on the server.",
      });
    }

    const credential =
      typeof req.body.credential === "string" ? req.body.credential.trim() : "";
    if (!credential) {
      return res.status(400).json({
        success: false,
        message: "Google credential token is required",
      });
    }

    const client = new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: clientId,
    });
    const payload = ticket.getPayload();

    if (!payload || !payload.sub || !payload.email) {
      return res.status(401).json({
        success: false,
        message: "Unable to verify Google account details",
      });
    }
    if (!payload.email_verified) {
      return res.status(401).json({
        success: false,
        message: "Google email is not verified",
      });
    }

    const googleId = String(payload.sub);
    const email = String(payload.email).trim().toLowerCase();
    const name =
      (typeof payload.name === "string" && payload.name.trim()) ||
      email.split("@")[0];
    const avatar = typeof payload.picture === "string" ? payload.picture : "";

    let user = await User.findOne({ $or: [{ googleId }, { email }] });
    if (user) {
      if (user.status === "Blocked") {
        return res.status(403).json({
          success: false,
          message: "Your account has been blocked. Please contact support.",
        });
      }
      user.googleId = googleId;
      user.email = email;
      if (name) user.name = name;
      if (avatar) user.avatar = avatar;
      if (!user.provider) user.provider = "google";
      user.lastLoginAt = new Date();
      await user.save();
    } else {
      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          const userNo = await getNextUserNo();
          user = await User.create({
            userNo,
            googleId,
            name,
            email,
            avatar,
            provider: "google",
            role: "Customer",
            status: "Active",
            phone: "",
            address: { line: "", city: "", state: "", pin: "" },
            lastLoginAt: new Date(),
          });
          break;
        } catch (err) {
          if (err.code !== 11000 || !err.keyPattern?.userNo || attempt === 2) throw err;
        }
      }
    }

    setAuthCookie(res, user);

    return res.status(200).json({
      success: true,
      message: "Signed in with Google",
      data: sanitizeUser(user),
    });
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: err?.message || "Google authentication failed",
    });
  }
};

const getCurrentUser = async (req, res) => {
  await syncLegacyAddress(req.user);
  return res.status(200).json({
    success: true,
    data: sanitizeUser(req.user),
  });
};

const logoutUser = (req, res) => {
  clearAuthCookie(res);
  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }
    if (String(req.user._id) !== id && req.user.role !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: sanitizeUser(user),
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to load user",
    });
  }
};

const updateUserProfile = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }
    if (String(req.user._id) !== id && req.user.role !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const phone =
      typeof req.body.phone === "string" ? req.body.phone.trim() : "";

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Please enter your name",
      });
    }
    if (phone && !/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit mobile number",
      });
    }

    user.name = name;
    user.phone = phone;
    if (req.file) {
      removeLocalAvatarFile(user.avatar);
      user.avatar = `/uploads/avatars/${req.file.filename}`;
    } else if (req.body.removeAvatar === true || req.body.removeAvatar === "true") {
      removeLocalAvatarFile(user.avatar);
      user.avatar = "";
    }
    const updated = await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: sanitizeUser(updated),
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to update profile",
    });
  }
};

const updateUserAddress = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }
    if (String(req.user._id) !== id && req.user.role !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const line = typeof req.body.line === "string" ? req.body.line.trim() : "";
    const city = typeof req.body.city === "string" ? req.body.city.trim() : "";
    const state =
      typeof req.body.state === "string" ? req.body.state.trim() : "";
    const pin = typeof req.body.pin === "string" ? req.body.pin.trim() : "";

    if (!line || !city || !state || !/^\d{6}$/.test(pin)) {
      return res.status(400).json({
        success: false,
        message: "Please provide complete address details and a 6-digit pincode",
      });
    }

    user.address = { line, city, state, pin };
    const nextItem = {
      label: "Home",
      name: user.name || "",
      phone: user.phone || "",
      line,
      city,
      state,
      pin,
      isDefault: true,
    };
    if (!Array.isArray(user.addresses) || user.addresses.length === 0) {
      user.addresses = [nextItem];
    } else {
      const defIdx = user.addresses.findIndex((a) => a.isDefault);
      const targetIdx = defIdx >= 0 ? defIdx : 0;
      user.addresses[targetIdx] = {
        ...user.addresses[targetIdx].toObject(),
        ...nextItem,
      };
    }
    const updated = await user.save();

    return res.status(200).json({
      success: true,
      message: "Address saved successfully",
      data: sanitizeUser(updated),
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to save address",
    });
  }
};

const addUserAddress = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }
    if (String(req.user._id) !== id && req.user.role !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await syncLegacyAddress(user);

    const label =
      (typeof req.body.label === "string" && req.body.label.trim()) || "Home";
    const name =
      (typeof req.body.name === "string" && req.body.name.trim()) || user.name;
    const phone =
      typeof req.body.phone === "string" ? req.body.phone.trim() : user.phone || "";
    const line = typeof req.body.line === "string" ? req.body.line.trim() : "";
    const city = typeof req.body.city === "string" ? req.body.city.trim() : "";
    const state =
      typeof req.body.state === "string" ? req.body.state.trim() : "";
    const pin = typeof req.body.pin === "string" ? req.body.pin.trim() : "";

    if (!name || name.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Please enter recipient full name",
      });
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number",
      });
    }
    if (!line || !city || !state || !/^\d{6}$/.test(pin)) {
      return res.status(400).json({
        success: false,
        message: "Please provide complete address details and a 6-digit pincode",
      });
    }

    const isFirst = !Array.isArray(user.addresses) || user.addresses.length === 0;
    user.addresses.push({
      label,
      name,
      phone,
      line,
      city,
      state,
      pin,
      isDefault: isFirst,
    });
    if (isFirst || !user.address?.line) {
      user.address = { line, city, state, pin };
    }
    if (!user.phone) user.phone = phone;

    const updated = await user.save();
    const added = updated.addresses[updated.addresses.length - 1];

    return res.status(201).json({
      success: true,
      message: "Delivery address added",
      data: sanitizeUser(updated),
      addedAddress: added,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to add address",
    });
  }
};

const deleteUserAddress = async (req, res) => {
  try {
    const { id, addrId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }
    if (String(req.user._id) !== id && req.user.role !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.addresses = (user.addresses || []).filter(
      (a) => String(a._id) !== String(addrId)
    );
    if (user.addresses.length > 0 && !user.addresses.some((a) => a.isDefault)) {
      user.addresses[0].isDefault = true;
    }
    if (user.addresses.length > 0) {
      const def = user.addresses[0];
      user.address = {
        line: def.line,
        city: def.city,
        state: def.state,
        pin: def.pin,
      };
    } else {
      user.address = { line: "", city: "", state: "", pin: "" };
    }

    const updated = await user.save();
    return res.status(200).json({
      success: true,
      message: "Address removed",
      data: sanitizeUser(updated),
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to remove address",
    });
  }
};

const sendChangePasswordOtp = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      "+passwordOtpHash +passwordOtpExpiresAt +passwordOtpVerified +passwordOtpAttempts"
    );
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    user.passwordOtpHash = hashOtp(otp);
    user.passwordOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    user.passwordOtpVerified = false;
    user.passwordOtpAttempts = 0;
    await user.save();

    await sendPasswordOtpEmail({
      to: user.email,
      name: user.name || "Customer",
      otp,
      expiresMinutes: 10,
    });

    return res.status(200).json({
      success: true,
      message: `OTP sent to ${user.email}`,
      data: {
        email: user.email,
        expiresInSeconds: 600,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to send OTP email",
    });
  }
};

const verifyChangePasswordOtp = async (req, res) => {
  try {
    const otp = typeof req.body.otp === "string" ? req.body.otp.trim() : "";
    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 6-digit OTP",
      });
    }

    const user = await User.findById(req.user._id).select(
      "+passwordOtpHash +passwordOtpExpiresAt +passwordOtpVerified +passwordOtpAttempts"
    );
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.passwordOtpHash || !user.passwordOtpExpiresAt) {
      return res.status(400).json({
        success: false,
        message: "Please request an OTP first",
      });
    }

    if (Date.now() > new Date(user.passwordOtpExpiresAt).getTime()) {
      user.passwordOtpHash = "";
      user.passwordOtpExpiresAt = null;
      user.passwordOtpVerified = false;
      user.passwordOtpAttempts = 0;
      await user.save();
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    if (Number(user.passwordOtpAttempts || 0) >= 5) {
      return res.status(429).json({
        success: false,
        message: "Too many incorrect attempts. Please request a new OTP.",
      });
    }

    const expectedBuf = Buffer.from(user.passwordOtpHash, "utf8");
    const providedBuf = Buffer.from(hashOtp(otp), "utf8");
    const matches =
      expectedBuf.length === providedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, providedBuf);

    if (!matches) {
      user.passwordOtpAttempts = Number(user.passwordOtpAttempts || 0) + 1;
      await user.save();
      return res.status(400).json({
        success: false,
        message: "Invalid OTP. Please check your Gmail and try again.",
      });
    }

    user.passwordOtpVerified = true;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "OTP verified. Enter your new password below.",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to verify OTP",
    });
  }
};

const changePasswordWithOtp = async (req, res) => {
  try {
    const newPassword =
      typeof req.body.newPassword === "string" ? req.body.newPassword : "";
    const confirmPassword =
      typeof req.body.confirmPassword === "string" ? req.body.confirmPassword : "";

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters",
      });
    }
    if (confirmPassword !== newPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    const user = await User.findById(req.user._id).select(
      "+passwordHash +passwordOtpHash +passwordOtpExpiresAt +passwordOtpVerified +passwordOtpAttempts"
    );
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (
      !user.passwordOtpVerified ||
      !user.passwordOtpExpiresAt ||
      Date.now() > new Date(user.passwordOtpExpiresAt).getTime()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please verify your OTP before changing password",
      });
    }

    user.passwordHash = hashPassword(newPassword);
    user.passwordOtpHash = "";
    user.passwordOtpExpiresAt = null;
    user.passwordOtpVerified = false;
    user.passwordOtpAttempts = 0;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully!",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to update password",
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  googleLogin,
  getCurrentUser,
  logoutUser,
  getUserById,
  updateUserProfile,
  updateUserAddress,
  addUserAddress,
  deleteUserAddress,
  sendChangePasswordOtp,
  verifyChangePasswordOtp,
  changePasswordWithOtp,
};
