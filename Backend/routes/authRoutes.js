const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const {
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
} = require("../controllers/authController");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

const avatarUploadDir = path.join(__dirname, "..", "uploads", "avatars");
fs.mkdirSync(avatarUploadDir, { recursive: true });

const avatarStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, avatarUploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase() || ".png";
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `avatar-${unique}${ext}`);
  },
});

const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

const uploadAvatar = multer({
  storage: avatarStorage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      cb(new Error("Only JPG, PNG, and WEBP profile images are allowed"));
      return;
    }
    cb(null, true);
  },
});

const uploadAvatarMiddleware = (req, res, next) => {
  const contentType = req.headers["content-type"] || "";
  if (!contentType.includes("multipart/form-data")) {
    return next();
  }
  uploadAvatar.single("avatar")(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "Profile image upload failed",
      });
    }
    return next();
  });
};

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/google", googleLogin);
router.post("/logout", logoutUser);
router.get("/me", requireAuth, getCurrentUser);
router.post("/change-password/send-otp", requireAuth, sendChangePasswordOtp);
router.post("/change-password/verify-otp", requireAuth, verifyChangePasswordOtp);
router.post("/change-password/reset", requireAuth, changePasswordWithOtp);
router.get("/users/:id", requireAuth, getUserById);
router.put("/users/:id/profile", requireAuth, uploadAvatarMiddleware, updateUserProfile);
router.put("/users/:id/address", requireAuth, updateUserAddress);
router.post("/users/:id/addresses", requireAuth, addUserAddress);
router.delete("/users/:id/addresses/:addrId", requireAuth, deleteUserAddress);

module.exports = router;
