const express = require("express");
const { getMyCart, syncMyCart, clearMyCart } = require("../controllers/cartController");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", requireAuth, getMyCart);
router.put("/", requireAuth, syncMyCart);
router.delete("/", requireAuth, clearMyCart);

module.exports = router;
