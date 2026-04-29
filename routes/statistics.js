const express = require("express");
const router = express.Router();

const { auth } = require("../middleware/auth");
const { getStatistics } = require("../controllers/statistics");

router.get("/", auth, getStatistics);

module.exports = router;
