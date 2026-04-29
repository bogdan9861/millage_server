const { prisma } = require("../prisma/prisma.client");
const { getDaysWord } = require("../utlls/getDaysWord");

const getNotifications = async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: {
        userId: req.user.id,
      },
      include: {
        car: true,
      },
    });

    res.status(200).json(notifications);
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: "Unknown server error" });
  }
};

const markNotificationAsRead = async (req, res) => {
  try {
    const { ids } = req.body;

    console.log("ids", ids);

    const notification = await prisma.notification.updateMany({
      where: {
        id: {
          in: ids,
        },
      },
      data: { isReaded: true },
    });

    res.status(200).json({
      success: true,
      message: "Уведомление отмечено как прочитанное",
      notification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Ошибка при обновлении уведомления",
      error: error.message,
    });
  }
};

const readAllNotifications = async (req, res) => {
  try {
    await prisma.notification.updateMany({
      where: {
        userId: req.user.id,
        isReaded: false,
      },
      data: {
        isReaded: true,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Ошибка при обновлении уведомления",
      error: error.message,
    });
  }
};

module.exports = {
  getNotifications,
  markNotificationAsRead,
  readAllNotifications,
};
