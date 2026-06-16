const express = require("express");
const router = express.Router();

const { auth } = require("../middleware/auth");
const file = require("../middleware/file");
const { createReport } = require("../controllers/report");

router.post("/", auth, file.single("image"), createReport);

module.exports = router;
