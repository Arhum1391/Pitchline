require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/logger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const { BOOKING_CATEGORIES, BOOKING_STATUSES } = require('./models/Booking');

const app = express();

// Enable CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// Parse JSON request bodies
app.use(express.json());

// Step 1.3: Log method and URL of every request
app.use(requestLogger);

// Health & metadata route
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'Sports Ground Booking API',
    categories: BOOKING_CATEGORIES,
    statusFlow: BOOKING_STATUSES,
  });
});

// Organized API routes
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);

// Step 1.4: Handle invalid URLs and errors
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`[SERVER] Sports Ground Booking API running on http://localhost:${PORT}`);
  });
}

start();
