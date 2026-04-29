const dayjs = require("dayjs");
const { prisma } = require("../prisma/prisma.client");

const getStatistics = async (req, res) => {
  try {
    const userId = req.user.id;
    const { carId, range = "6months", startDate, endDate } = req.query;

    // =========================
    // FILTER PERIOD
    // =========================
    let dateFilter = {};

    if (startDate && endDate) {
      dateFilter = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    } else {
      const monthsMap = {
        "3months": 3,
        "6months": 6,
        year: 12,
      };

      const months = monthsMap[range] || 6;

      dateFilter = {
        gte: dayjs().subtract(months, "month").toDate(),
      };
    }

    const whereTrips = {
      userId,
      ...(carId && carId !== "all" && { carId }),
      date: dateFilter,
    };

    const whereFuel = {
      userId,
      ...(carId && carId !== "all" && { carId }),
      date: dateFilter,
    };

    const [trips, fuelExpences, cars] = await Promise.all([
      prisma.trip.findMany({ where: whereTrips }),
      prisma.fuelExpence.findMany({ where: whereFuel }),
      prisma.car.findMany({ where: { userId } }),
    ]);

    // =========================
    // PREP MAPS
    // =========================

    const monthsSet = new Set();

    trips.forEach((t) => {
      monthsSet.add(dayjs(t.date).format("MMM YYYY"));
    });

    const months = Array.from(monthsSet).sort(
      (a, b) => dayjs(a).valueOf() - dayjs(b).valueOf()
    );

    // =========================
    // CHART DATA
    // =========================

    const mileageData = [];
    const fuelCostData = [];
    const consumptionData = [];

    cars.forEach((car) => {
      months.forEach((month) => {
        const carTrips = trips.filter(
          (t) =>
            t.carId === car.id && dayjs(t.date).format("MMM YYYY") === month
        );

        const distance = carTrips.reduce(
          (s, t) => s + (t.endMillage - t.startMillage),
          0
        );

        const cost = carTrips.reduce((s, t) => s + (t.fuelCost || 0), 0);

        const fuel = carTrips.reduce((s, t) => s + (t.fuelWaste || 0), 0);

        const consumption = distance > 0 ? (fuel / distance) * 100 : 0;

        mileageData.push({
          month,
          car: car.name,
          value: distance,
        });

        fuelCostData.push({
          month,
          car: car.name,
          value: cost,
        });

        consumptionData.push({
          month,
          car: car.name,
          value: Number(consumption.toFixed(1)),
        });
      });
    });

    // =========================
    // PIE (распределение)
    // =========================

    const pieData = cars.map((car) => {
      const carTrips = trips.filter((t) => t.carId === car.id);

      const distance = carTrips.reduce(
        (s, t) => s + (t.endMillage - t.startMillage),
        0
      );

      return {
        type: car.name,
        value: distance,
      };
    });

    // =========================
    // TOP CARS
    // =========================

    const topCars = cars
      .map((car) => {
        const carTrips = trips.filter((t) => t.carId === car.id);

        const distance = carTrips.reduce(
          (s, t) => s + (t.endMillage - t.startMillage),
          0
        );

        const fuel = carTrips.reduce((s, t) => s + (t.fuelWaste || 0), 0);

        const cost = carTrips.reduce((s, t) => s + (t.fuelCost || 0), 0);

        const consumption = distance > 0 ? (fuel / distance) * 100 : 0;

        return {
          name: car.name,
          consumption: Number(consumption.toFixed(1)),
          cost,
          efficiency: Math.max(0, 100 - consumption * 3),
        };
      })
      .sort((a, b) => a.consumption - b.consumption);

    // =========================
    // MONTHLY INSIGHTS
    // =========================

    const monthlyInsights = [];

    months.forEach((month, index) => {
      const monthTrips = trips.filter(
        (t) => dayjs(t.date).format("MMM YYYY") === month
      );

      const distance = monthTrips.reduce(
        (s, t) => s + (t.endMillage - t.startMillage),
        0
      );

      const cost = monthTrips.reduce((s, t) => s + (t.fuelCost || 0), 0);

      const fuel = monthTrips.reduce((s, t) => s + (t.fuelWaste || 0), 0);

      const prevDistance =
        index > 0 ? monthlyInsights[index - 1].totalDistance : 0;

      monthlyInsights.push({
        month,
        totalDistance: distance,
        totalCost: cost,
        avgConsumption:
          distance > 0 ? Number(((fuel / distance) * 100).toFixed(1)) : 0,
        trips: monthTrips.length,
        trend: distance >= prevDistance ? "up" : "down",
      });
    });

    // =========================
    // FORECAST (среднее 3 мес)
    // =========================

    const last = monthlyInsights.slice(-3);

    const forecast = {
      distance: Math.round(
        last.reduce((s, m) => s + m.totalDistance, 0) / (last.length || 1)
      ),
      cost: Math.round(
        last.reduce((s, m) => s + m.totalCost, 0) / (last.length || 1)
      ),
      consumption: Number(
        (
          last.reduce((s, m) => s + m.avgConsumption, 0) / (last.length || 1)
        ).toFixed(1)
      ),
      percent: 68,
      trend: 15,
    };

    // =========================
    // TOTAL STATS
    // =========================

    const totalMileage = cars.reduce((s, c) => s + c.millage, 0);

    const avgConsumption = (
      cars.reduce((s, c) => s + c.consumption, 0) / (cars.length || 1)
    ).toFixed(1);

    const totalFuelCost = fuelExpences.reduce((s, f) => s + f.cost, 0);

    // =========================
    // RESPONSE
    // =========================

    return res.json({
      cards: {
        totalMileage,
        avgConsumption,
        totalFuelCost,
        efficiency: 83,
      },
      charts: {
        mileageData,
        fuelCostData,
        consumptionData,
        pieData,
      },
      tables: {
        topCars,
      },
      trends: {
        monthlyInsights,
        forecast,
      },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Ошибка статистики" });
  }
};

module.exports = {
  getStatistics,
};
