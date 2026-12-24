const express = require('express');
const {
  createBooking,
  getBookings,
  getBookingById,
  updateBooking,
  advanceBookingStatus,
  deleteBooking,
  getIncompleteStatsByCategory,
} = require('../controllers/bookingController');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/errorHandler');

const router = express.Router();

// All booking routes require JWT authentication
router.use(authenticate);

// Aggregation endpoint: count of not-yet-completed bookings per category
router.get('/stats/pending-by-category', getIncompleteStatsByCategory);

// CRUD routes
router.get('/', getBookings);
router.post('/', createBooking);
router.get('/:id', validateObjectId, getBookingById);

// Admin-only mutation routes
router.put('/:id', authorizeRoles('admin'), validateObjectId, updateBooking);
router.patch('/:id/status', authorizeRoles('admin'), validateObjectId, advanceBookingStatus);
router.delete('/:id', authorizeRoles('admin'), validateObjectId, deleteBooking);

module.exports = router;
