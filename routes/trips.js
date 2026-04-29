const express = require("express");
const router = express.Router();

const { auth } = require("../middleware/auth");
const {
  createTrip,
  editTrip,
  getTrips,
  removeTrip,
} = require("../controllers/trips");

router.post("/", auth, createTrip);
router.put("/:id", auth, editTrip);
router.get("/", auth, getTrips);
router.delete("/:id", auth, removeTrip);

module.exports = router;
