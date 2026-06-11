const express = require("express");
const router = express.Router();

const { auth } = require("../middleware/auth");
const {
  register,
  login,
  current,
  edit,
  changePassword,
  getAllUsers,
  removeUser,
} = require("../controllers/users");

router.post("/register", register);
router.post("/login", login);
router.get("/", auth, current);
router.put("/", auth, edit);
router.put("/change-password", auth, changePassword);

router.get("/all", auth, getAllUsers);
router.delete("/:id", auth, removeUser);

module.exports = router;
