const express = require("express");
const router = express.Router();

const fileMiddleware = require("../middleware/file");
const { auth } = require("../middleware/auth");
const {
  getFuelExpence,
  createFuelExpence,
  editFuelExpence,
  removeFuelExpence,
  getTotalFuelExpenceForCar,
} = require("../controllers/fuelExpences");

router.get("/", auth, getFuelExpence);
router.post("/", auth, fileMiddleware.single("file"), createFuelExpence);
router.put("/:id", auth, editFuelExpence);
router.delete("/:id", auth, removeFuelExpence);
router.get("/fuelExpence/:carId", auth, getTotalFuelExpenceForCar);

module.exports = router;
