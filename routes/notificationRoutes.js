const express = require('express');
const { getTopNotifications } = require('../controllers/notificationController');

const router = express.Router();

// GET /notifications/top
router.get('/top', getTopNotifications);

module.exports = router;
