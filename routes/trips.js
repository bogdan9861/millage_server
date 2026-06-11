const express = require("express");
const router = express.Router();
const file = require("../middleware/file");

const { auth } = require("../middleware/auth");
const {
  createTrip,
  editTrip,
  getTrips,
  removeTrip,
  getUserTrips,
} = require("../controllers/trips");

router.post("/", auth, file.single("file"), createTrip);
router.put("/:id", auth, editTrip);
router.get("/", auth, getTrips);
router.delete("/:id", auth, removeTrip);
router.get("/users/:id", auth, getUserTrips);

module.exports = router;
