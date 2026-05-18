const notificationService = require('../services/notificationService');

async function getTopNotifications(req, res, next) {
  try {
    const notifications = await notificationService.fetchNotifications();
    const topNotifications = notificationService.getTopNotifications(notifications);

    return res.json({
      count: topNotifications.length,
      topNotifications,
    });
  } catch (error) {
    // Pass the error to the global error handler
    next(error);
  }
}

module.exports = {
  getTopNotifications,
};