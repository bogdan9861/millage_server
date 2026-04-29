const { prisma } = require("../prisma/prisma.client");

const createTrip = async (req, res) => {
  try {
    const {
      date,
      startPoint,
      endPoint,
      startMillage,
      endMillage,
      duration,
      fuelWaste,
      fuelCost,
      message,
      carId,
      routeType,
      weather,
    } = req.body;

    const trip = await prisma.trip.create({
      data: {
        date,
        startPoint,
        endPoint,
        startMillage: Number(startMillage),
        endMillage: Number(endMillage),
        duration: Number(duration),
        fuelWaste: Number(fuelWaste),
        fuelCost: Number(fuelCost),
        routeType,
        message,
        carId,
        weather,
        userId: req.user.id,
      },
      include: {
        car: true,
      },
    });

    res.status(200).json(trip);
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: "Unknown server error" });
  }
};

const editTrip = async (req, res) => {
  try {
    const {
      date,
      startPoint,
      endPoint,
      startMillage,
      endMillage,
      duration,
      fuelWaste,
      fuelCost,
      message,
      carId,
    } = req.body;
    const { id } = req.params;

    const trip = await prisma.trip.update({
      where: {
        id,
      },
      data: {
        date,
        startPoint,
        endPoint,
        startMillage: Number(startMillage),
        endMillage: Number(endMillage),
        duration: Number(duration),
        fuelWaste: Number(fuelWaste),
        fuelCost: Number(fuelCost),
        message,
        carId,
      },
      include: {
        car: true,
      },
    });

    res.status(200).json(trip);
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: "Unknown server error" });
  }
};

const getTrips = async (req, res) => {
  try {
    const trips = await prisma.trip.findMany({
      where: {
        userId: req.user.id,
      },
      include: {
        car: true,
      },
    });

    res.status(200).json(trips);
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: "Unknown server error" });
  }
};

const removeTrip = async (req, res) => {
  try {
    const { id } = req.params;

    const trip = await prisma.trip.findFirst({
      where: {
        id,
      },
    });

    if (!trip)
      return res
        .status(404)
        .json({ message: "Cannot find trip with specified id" });

    await prisma.trip.delete({ where: { id } });

    res.status(200).json({ message: "success" });
  } catch (error) {
    res.status(500).json({ message: "Unknown server error" });
  }
};

module.exports = {
  createTrip,
  editTrip,
  getTrips,
  removeTrip,
};
