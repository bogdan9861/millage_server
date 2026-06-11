const { prisma } = require("../prisma/prisma.client");
const uploadFile = require("../utlls/uploadFile");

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

    console.log(req?.file?.path);

    uploadFile(req?.file?.path)
      .then(async ({ url }) => {
        const trip = await prisma.trip.create({
          data: {
            date: new Date(date).toISOString(),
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
            fileUrl: url,
          },
          include: {
            car: true,
          },
        });

        res.status(200).json(trip);
      })
      .catch((e) => {
        console.log(e);

        res.status(500).json({ message: "Failed to upload the file" });
      });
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

const getUserTrips = async (req, res) => {
  try {
    const { id } = req.params;

    const adminId = req.user.id;
    const adminRole = req.user.role;

    if (adminRole !== "ADMIN") {
      return res.status(403).json({
        message: "Доступ запрещен. Только для администраторов.",
      });
    }

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: "Пользователь не найден" });
    }

    const trips = await prisma.trip.findMany({
      where: {
        userId: id,
      },
      include: {
        car: {
          select: {
            id: true,
            name: true,
            number: true,
            consumption: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        date: "desc",
      },
    });

    const formattedTrips = trips.map((trip) => ({
      id: trip.id,
      date: trip.date,
      startPoint: trip.startPoint,
      endPoint: trip.endPoint,
      startMillage: trip.startMillage,
      endMillage: trip.endMillage,
      distance: trip.endMillage - trip.startMillage,
      duration: trip.duration,
      fuelWaste: trip.fuelWaste,
      fuelCost: trip.fuelCost,
      fuelEfficiency: (
        (trip.fuelWaste / (trip.endMillage - trip.startMillage)) *
        100
      ).toFixed(1),
      message: trip.message,
      rating: trip.rating,
      routeType: trip.routeType,
      weather: trip.weather,
      fileUrl: trip.fileUrl,
      car: trip.car,
      user: trip.user,
    }));

    res.status(200).json({
      success: true,
      count: formattedTrips.length,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      trips: formattedTrips,
    });
  } catch (error) {
    console.error("Error in getUserTrips:", error);
    res.status(500).json({
      message: "Ошибка при получении поездок пользователя",
      error: error.message,
    });
  }
};

module.exports = {
  createTrip,
  editTrip,
  getTrips,
  removeTrip,
  getUserTrips,
};
