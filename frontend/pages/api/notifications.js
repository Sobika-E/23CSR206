import axios from 'axios';
import sampleNotifications from '../../data/sampleNotifications.json';

const API_URL = process.env.NOTIFICATION_API_URL || 'http://4.224.186.213/evaluation-service/notifications';
const API_TOKEN = process.env.NOTIFICATION_API_TOKEN || '';

function normalize(notification) {
  return {
    ID: notification.ID || notification.id || null,
    Type: notification.Type || notification.type || null,
    Message: notification.Message || notification.message || null,
    Timestamp: notification.Timestamp || notification.timestamp || notification.date || notification.createdAt || null,
    read: notification.read === undefined ? 1 : notification.read,
  };
}

function filterNotifications(notifications, notificationType) {
  if (!notificationType || notificationType === 'All') {
    return notifications;
  }
  return notifications.filter((notification) => notification.Type === notificationType);
}

export default async function handler(req, res) {
  const { limit = '20', page = '1', notification_type } = req.query;
  const limitValue = parseInt(limit, 10) || 20;
  const pageValue = parseInt(page, 10) || 1;

  if (!API_TOKEN) {
    const normalized = sampleNotifications.map(normalize);
    const filtered = filterNotifications(normalized, notification_type);
    const offset = (pageValue - 1) * limitValue;
    const pageItems = filtered.slice(offset, offset + limitValue);

    return res.status(200).json({
      notifications: pageItems,
      total: filtered.length,
      page: pageValue,
      limit: limitValue,
      source: 'local-sample',
    });
  }

  try {
    const response = await axios.get(API_URL, {
      params: {
        limit: limitValue,
        page: pageValue,
        notification_type,
      },
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${API_TOKEN}`,
      },
      timeout: 10000,
    });

    const data = response.data;
    const notifications = Array.isArray(data.notifications) ? data.notifications : data;
    const normalized = notifications.map(normalize);

    return res.status(200).json({
      notifications: normalized,
      total: normalized.length,
      page: pageValue,
      limit: limitValue,
      source: 'external-api',
    });
  } catch (error) {
    return res.status(502).json({
      message: 'Failed to fetch notifications from the external API',
      details: error.message,
    });
  }
}
