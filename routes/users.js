const express = require("express");
const router = express.Router();

const { auth } = require("../middleware/auth");
const {
  register,
  login,
  current,
  edit,
  changePassword,
} = require("../controllers/users");

router.post("/register", register);
router.post("/login", login);
router.get("/", auth, current);
router.put("/", auth, edit);
router.put("/change-password", auth, changePassword);

module.exports = router;
