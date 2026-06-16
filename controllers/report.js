const { prisma } = require("../prisma/prisma.client");
const uploadFile = require("../utlls/uploadFile");

const createReport = async (req, res) => {
  try {
    const { carId } = req.body;

    console.log("file ====>", req?.file);

    uploadFile(req?.file?.path)
      .then(async ({ url }) => {
        const report = await prisma.odometrReport.create({
          data: {
            carId,
            imageUrl: url,
          },
        });

        return res.status(200).json(report);
      })
      .catch((e) => {
        console.log(e);

        res.status(500).json({ message: "Upload error" });
      });
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: "Unknown server error" });
  }
};

module.exports = {
  createReport,
};
