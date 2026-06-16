const express = require("express");
const cors = require("cors");
const logger = require("morgan");
const path = require("path");
require("dotenv").config();

const cron = require("node-cron");
const {
  checkMaintenanceNotifications,
} = require("./controllers/notifications");

cron.schedule("0 9 * * *", async () => {
  console.log("Запуск проверки технического обслуживания...");
  const req = {};
  const res = {
    status: (code) => ({
      json: (data) => console.log(`Status ${code}:`, data),
    }),
  };

  await checkMaintenanceNotifications(req, res);
});

const {
  startMaintenanceScheduler,
} = require("./scheduler/maintenance.scheduler");
const { startOverdueScheduler } = require("./scheduler/overdue.scheduler");

startMaintenanceScheduler();
startOverdueScheduler();

const app = express();

app.use(cors({ origin: "*" }));

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use("/public", express.static(path.join(__dirname, "public")));

app.use("/api/users", require("./routes/users"));
app.use("/api/cars", require("./routes/cars"));
app.use("/api/trips", require("./routes/trips"));
app.use("/api/fuel", require("./routes/fuelExpences"));
app.use("/api/notifications", require("./routes/notifications"));
app.use("/api/statistics", require("./routes/statistics"));
app.use("/api/reports", require("./routes/report"));

module.exports = app;
