function calculateNotificationScore(notification) {
  const type = String(notification.type || notification.Type || '').toLowerCase();

  let typeScore = 0;
  if (type === 'placement') {
    typeScore = 30;
  } else if (type === 'event') {
    typeScore = 20;
  } else if (type === 'result') {
    typeScore = 10;
  } else {
    typeScore = 5;
  }

  const isUnread =
    notification.read === 0 ||
    notification.read === '0' ||
    notification.read === false;

  const unreadScore = isUnread ? 5 : 0;
  return typeScore + unreadScore;
}

module.exports = {
  calculateNotificationScore,
};