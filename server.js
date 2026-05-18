const express = require('express');
const notificationRoutes = require('./routes/notificationRoutes');
const logger = require('./middleware/logger');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to log all incoming requests
app.use(logger);

// Basic health endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Campus Notifications Microservice is running' });
});

// Notification routes
app.use('/notifications', notificationRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'An unexpected error happened while processing the request',
  });
});

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});