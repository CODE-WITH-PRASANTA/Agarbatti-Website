const express = require("express");
const {
  getUsers,
  createUser,
  updateUser,
  bulkUpdateUserStatus,
  deleteUser,
  bulkDeleteUsers,
} = require("../controllers/userController");

const router = express.Router();

router.get("/", getUsers);
router.post("/", createUser);
router.patch("/bulk/status", bulkUpdateUserStatus);
router.post("/bulk/delete", bulkDeleteUsers);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

module.exports = router;
