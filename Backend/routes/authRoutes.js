const express = require("express");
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
} = require("../controllers/authController");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/google", googleLogin);
router.post("/logout", logoutUser);
router.get("/me", requireAuth, getCurrentUser);
router.get("/users/:id", requireAuth, getUserById);
router.put("/users/:id/profile", requireAuth, updateUserProfile);
router.put("/users/:id/address", requireAuth, updateUserAddress);
router.post("/users/:id/addresses", requireAuth, addUserAddress);
router.delete("/users/:id/addresses/:addrId", requireAuth, deleteUserAddress);

module.exports = router;
