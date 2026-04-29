const express = require("express");
const router = express.Router();

const fileMiddleware = require("../middleware/file");
const { auth } = require("../middleware/auth");
const {
  getNotifications,
  markNotificationAsRead,
  readAllNotifications,
} = require("../controllers/notifications");

router.get("/", auth, getNotifications);
router.put("/read", auth, markNotificationAsRead);
router.get("/readAll", auth, readAllNotifications);

module.exports = router;
