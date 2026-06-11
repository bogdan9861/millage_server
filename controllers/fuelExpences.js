const { prisma } = require("../prisma/prisma.client");
const uploadFile = require("../utlls/uploadFile");

const createFuelExpence = async (req, res) => {
  try {
    const { cost, currentMillage, liters, fullTank, date, carId } = req.body;

    console.log(req?.file);

    if (!req?.file?.path) {
      return res.status(400).json({ message: "Прикрепите чек" });
    }

    const car = await prisma.car.findFirst({
      where: {
        id: carId,
      },
      include: {
        fuelExpencess: true,
      },
    });

    if (currentMillage < car.millage) {
      return res.status(500).json({
        message: "Текущий пробег не может быть меньше чем предыдущий",
      });
    }

    uploadFile(req?.file?.path)
      .then(async ({ url }) => {
        const fuelExpence = await prisma.fuelExpence.create({
          data: {
            cost: Number(cost),
            currentMillage: Number(currentMillage),
            liters: Number(liters),
            fullTank: Boolean(Number(fullTank)),
            date: new Date(date).toISOString(),
            carId,
            userId: req.user.id,
            fileUrl: url,
          },
          include: {
            car: true,
          },
        });

        return res.status(200).json(fuelExpence);
      })
      .catch((e) => {
        console.log(e);

        return res.status(500).json({ message: "Failed to upload file" });
      });
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: "Unknown server error" });
  }
};

const editFuelExpence = async (req, res) => {
  try {
    const { cost, currentMillage, liters, fullTank, date, carId } = req.body;
    const { id } = req.params;

    const fuelExpence = await prisma.fuelExpence.update({
      where: {
        id,
      },
      data: {
        cost: Number(cost),
        currentMillage: Number(currentMillage),
        liters: Number(liters),
        fullTank: Boolean(Number(fullTank)),
        date,
        carId,
      },
      include: {
        car: true,
      },
    });

    res.status(200).json(fuelExpence);
  } catch (error) {
    res.status(500).json({ message: "Unknown server error" });
  }
};

const getFuelExpence = async (req, res) => {
  try {
    const fuelExpence = await prisma.fuelExpence.findMany({
      where: {
        userId: req.user.id,
      },
    });

    res.status(200).json(fuelExpence);
  } catch (error) {
    res.status(500).json({ message: "Unknown server error" });
  }
};

const removeFuelExpence = async (req, res) => {
  try {
    const { id } = req.params;

    const fuelExpence = await prisma.fuelExpence.findFirst({
      where: {
        id,
      },
      include: {
        car: {
          include: {
            fuelExpencess: true,
          },
        },
      },
    });

    if (!fuelExpence)
      return res
        .status(404)
        .json({ message: "Cannot find fuel expence with specefied id" });

    await prisma.fuelExpence.delete({
      where: {
        id,
      },
    });

    await prisma.car.update({
      where: {
        id: fuelExpence.carId,
      },
      data: {
        consumption:
          fuelExpence.car.fuelExpencess.reduce((sum, c) => sum + c.cost, 0) /
          fuelExpence.car.fuelExpencess.length,
      },
    });

    res.status(200).json({ message: "success" });
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: "Unknown server error" });
  }
};

const getTotalFuelExpenceForCar = async (req, res) => {
  try {
    const { carId } = req.params;

    const totalExpence = await prisma.fuelExpence.aggregate({
      where: {
        userId: req.user.id,
        carId,
      },
      _sum: {
        cost: true,
      },
    });

    return res.status(200).json(totalExpence);
  } catch (error) {
    res.status(500).json({ message: "Unknown server error" });
  }
};

module.exports = {
  createFuelExpence,
  editFuelExpence,
  getFuelExpence,
  removeFuelExpence,
  getTotalFuelExpenceForCar,
};
