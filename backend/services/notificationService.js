const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { calculateNotificationScore } = require('../utils/priorityCalculator');

const NOTIFICATION_API_URL = process.env.NOTIFICATION_API_URL || '';
const NOTIFICATION_API_AUTH = process.env.NOTIFICATION_API_AUTH || '';
const NOTIFICATION_API_TOKEN = process.env.NOTIFICATION_API_TOKEN || '';
const USE_LOCAL_NOTIFICATIONS = process.env.USE_LOCAL_NOTIFICATIONS === 'true';

function loadLocalNotifications() {
  const samplePath = path.join(__dirname, '..', 'data', 'sampleNotifications.json');
  const raw = fs.readFileSync(samplePath, 'utf8');
  return JSON.parse(raw);
}

async function fetchNotifications() {
  if (USE_LOCAL_NOTIFICATIONS) {
    return loadLocalNotifications();
  }

  if (!NOTIFICATION_API_URL) {
    const error = new Error(
      'Notification API URL is not configured. Please set NOTIFICATION_API_URL environment variable to the provided API endpoint.'
    );
    error.status = 500;
    throw error;
  }

  const headers = {
    Accept: 'application/json',
  };

  if (NOTIFICATION_API_AUTH) {
    headers.Authorization = NOTIFICATION_API_AUTH;
  } else if (NOTIFICATION_API_TOKEN) {
    headers.Authorization = `Bearer ${NOTIFICATION_API_TOKEN}`;
  }

  try {
    const response = await axios.get(NOTIFICATION_API_URL, {
      timeout: 10000,
      headers,
    });

    let data = response.data;

    if (data && Array.isArray(data.notifications)) {
      data = data.notifications;
    }

    if (!Array.isArray(data)) {
      const error = new Error('Notification API returned invalid data format. Expected an array or an object with notifications array.');
      error.status = 502;
      throw error;
    }

    if (data.length === 0) {
      const error = new Error('Notification API returned an empty notification list.');
      error.status = 204;
      throw error;
    }

    return data;
  } catch (axiosError) {
    const error = new Error(
      `Failed to fetch notifications from external API: ${axiosError.message}`
    );
    error.status = 502;
    throw error;
  }
}

function getNotificationTimestamp(notification) {
  return new Date(notification.Timestamp || notification.timestamp || notification.date || notification.createdAt || 0).getTime();
}

function normalizeNotification(notification) {
  return {
    ID: notification.ID || notification.id || null,
    Type: notification.Type || notification.type || null,
    Message: notification.Message || notification.message || null,
    Timestamp: notification.Timestamp || notification.timestamp || notification.date || notification.createdAt || null,
    read: notification.read === undefined ? 1 : notification.read,
    priorityScore: calculateNotificationScore(notification),
  };
}

function getTopNotifications(notifications) {
  const normalizedNotifications = notifications.map(normalizeNotification);

  const sorted = normalizedNotifications.sort((a, b) => {
    if (b.priorityScore !== a.priorityScore) {
      return b.priorityScore - a.priorityScore;
    }

    const dateA = getNotificationTimestamp(a);
    const dateB = getNotificationTimestamp(b);
    return dateB - dateA;
  });

  return sorted.slice(0, 10).map(({ priorityScore, ...notification }) => notification);
}

module.exports = {
  fetchNotifications,
  getTopNotifications,
};