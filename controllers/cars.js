const { prisma } = require("../prisma/prisma.client");
const uploadFile = require("../utlls/uploadFile");

const createCar = async (req, res) => {
  try {
    const {
      name,
      number,
      millage,
      lastMaintanceDate,
      nextMaintance,
      consumption,
    } = req.body;
    const file = req.file;

    console.log(file);

    const isExist = await prisma.car.findFirst({
      where: {
        number,
        userId: req.user.id,
      },
    });

    if (isExist) {
      return res
        .status(400)
        .json({ message: "Car with this number is already exist" });
    }

    const prismaCreateCar = async (url) => {
      const car = await prisma.car.create({
        data: {
          name,
          number,
          millage: Number(millage),
          lastMaintanceDate,
          nextMaintance,
          consumption: Number(consumption),
          userId: req.user.id,
          imageUrl: url,
        },
      });

      res.status(201).json(car);
    };

    if (file?.path) {
      uploadFile(file?.path)
        .then(({ url }) => {
          prismaCreateCar(url);
        })
        .catch((e) => {
          res.status(500).json({ message: "Failed to upload file" });
        });
    } else {
      prismaCreateCar();
    }
  } catch (error) {
    res.status(500).json({ message: "Unknown server error" });
  }
};

const editCar = async (req, res) => {
  try {
    const {
      name,
      number,
      millage,
      lastMaintanceDate,
      nextMaintance,
      consumption,
    } = req.body;
    const { id } = req.params;
    const file = req.file;

    const car = await prisma.car.findFirst({
      where: {
        id,
      },
    });

    if (!car) {
      return res
        .status(404)
        .json({ message: "Cannot find car with speiied id" });
    }

    const prismaUpdateCar = async (url) => {
      const updatedCar = await prisma.car.update({
        where: {
          id,
        },
        data: {
          name: name || car.name,
          number: number || car.number,
          millage: Number(millage) || car.millage,
          lastMaintanceDate: lastMaintanceDate || car.lastMaintanceDate,
          nextMaintance: nextMaintance || car.nextMaintance,
          consumption: Number(consumption) || car.consumption,
        },
      });

      return res.status(200).json(updatedCar);
    };

    if (file?.path) {
      uploadFile(file?.path).then(({ url }) => {
        prismaUpdateCar(url);
      });
    } else {
      prismaUpdateCar();
    }
  } catch (error) {
    res.status(500).json({ message: "Unknown server error" });
  }
};

const removeCar = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.car.delete({
      where: {
        id,
      },
    });

    return res.status(200).json({ status: "success" });
  } catch (error) {
    res.status(500).json({ message: "Unknown server error" });
  }
};

const getCars = async (req, res) => {
  try {
    const cars = await prisma.car.findMany({
      where: {
        userId: req.user.id,
      },
      include: {
        trips: true,
        fuelExpencess: true,
      },
    });

    res.status(200).json(cars);
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: "Unknown server error" });
  }
};

const getAllCars = async (req, res) => {
  try {
    const cars = await prisma.car.findMany({
      include: {
        odometrReports: true,
      },
    });

    res.status(200).json(cars);
  } catch (error) {
    res.status(500).json({ message: "Unknown server error" });
  }
};

module.exports = {
  createCar,
  editCar,
  removeCar,
  getCars,
  getAllCars,
};
