const mongoose = require('mongoose');
const {
  Booking,
  BOOKING_CATEGORIES,
  BOOKING_STATUSES,
  getNextStatus,
  isValidStatusTransition,
} = require('../models/Booking');

function validateBookingPayload(body, isUpdate = false) {
  const errors = [];

  if (!isUpdate || body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length < 3) {
      errors.push('Title is required and must be at least 3 characters.');
    }
  }

  if (!isUpdate || body.category !== undefined) {
    if (!BOOKING_CATEGORIES.includes(body.category)) {
      errors.push(`Category must be one of: ${BOOKING_CATEGORIES.join(', ')}.`);
    }
  }

  if (!isUpdate || body.playersCount !== undefined) {
    const count = Number(body.playersCount);
    if (!Number.isInteger(count) || count < 2 || count > 40) {
      errors.push('Players count must be a whole number between 2 and 40.');
    }
  }

  if (!isUpdate || body.date !== undefined) {
    const parsedDate = new Date(body.date);
    if (!body.date || Number.isNaN(parsedDate.getTime())) {
      errors.push('A valid booking date is required.');
    }
  }

  return errors;
}

// POST /api/bookings
async function createBooking(req, res, next) {
  try {
    const errors = validateBookingPayload(req.body, false);
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    // New bookings always start at the first status in the fixed order ('Pending')
    const booking = await Booking.create({
      userId: req.user._id,
      userName: req.body.userName && req.user.role === 'admin'
        ? String(req.body.userName).trim()
        : req.user.name,
      title: req.body.title.trim(),
      category: req.body.category,
      playersCount: Number(req.body.playersCount),
      date: new Date(req.body.date),
      status: BOOKING_STATUSES[0],
    });

    res.status(201).json({
      success: true,
      data: booking,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/bookings
async function getBookings(req, res, next) {
  try {
    const filter = {};

    // Normal users can only view their own bookings; admins can view all
    if (req.user.role !== 'admin') {
      filter.userId = req.user._id;
    }

    if (req.query.status && req.query.status !== 'All') {
      if (!BOOKING_STATUSES.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status filter. Allowed values: ${BOOKING_STATUSES.join(', ')}.`,
        });
      }
      filter.status = req.query.status;
    }

    if (req.query.category && req.query.category !== 'All') {
      if (!BOOKING_CATEGORIES.includes(req.query.category)) {
        return res.status(400).json({
          success: false,
          message: `Invalid category filter. Allowed values: ${BOOKING_CATEGORIES.join(', ')}.`,
        });
      }
      filter.category = req.query.category;
    }

    const bookings = await Booking.find(filter).sort({ date: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/bookings/:id
async function getBookingById(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking record not found.',
      });
    }

    if (req.user.role !== 'admin' && booking.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own bookings.',
      });
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (err) {
    next(err);
  }
}

// PUT /api/bookings/:id (Admin only)
async function updateBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking record not found.',
      });
    }

    const errors = validateBookingPayload(req.body, true);
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    if (req.body.status !== undefined) {
      if (!BOOKING_STATUSES.includes(req.body.status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status. Allowed values: ${BOOKING_STATUSES.join(', ')}.`,
        });
      }

      if (!isValidStatusTransition(booking.status, req.body.status)) {
        const currentIdx = BOOKING_STATUSES.indexOf(booking.status);
        const remaining = BOOKING_STATUSES.slice(currentIdx + 1);
        const hint = remaining.length > 0
          ? `Status can only move forward in order. Allowed next statuses after "${booking.status}": ${remaining.join(', ')}.`
          : `Booking is already "${booking.status}" and cannot change status further.`;

        return res.status(400).json({
          success: false,
          message: hint,
        });
      }

      booking.status = req.body.status;
    }

    if (req.body.title !== undefined) booking.title = req.body.title.trim();
    if (req.body.category !== undefined) booking.category = req.body.category;
    if (req.body.playersCount !== undefined) booking.playersCount = Number(req.body.playersCount);
    if (req.body.date !== undefined) booking.date = new Date(req.body.date);
    if (req.body.userName !== undefined && String(req.body.userName).trim().length >= 2) {
      booking.userName = String(req.body.userName).trim();
    }

    await booking.save();

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/bookings/:id/status (Admin only - enforces strict next-step order)
async function advanceBookingStatus(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking record not found.',
      });
    }

    const expectedNext = getNextStatus(booking.status);
    const requestedStatus = req.body.status || expectedNext;

    if (!expectedNext) {
      return res.status(400).json({
        success: false,
        message: `Booking is already "${booking.status}" and cannot be advanced further.`,
      });
    }

    if (requestedStatus !== expectedNext) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${booking.status}" to "${requestedStatus}". Next allowed status is "${expectedNext}".`,
      });
    }

    booking.status = expectedNext;
    await booking.save();

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/bookings/:id (Admin only)
async function deleteBooking(req, res, next) {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking record not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Booking deleted successfully.',
      data: { id: booking._id.toString() },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/bookings/stats/pending-by-category
// MongoDB Aggregation: number of records not yet completed in each category
async function getIncompleteStatsByCategory(req, res, next) {
  try {
    const matchStage = { status: { $ne: 'Completed' } };
    if (req.user.role !== 'admin') {
      matchStage.userId = new mongoose.Types.ObjectId(req.user._id);
    }

    const aggregated = await Booking.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$category',
          notCompletedCount: { $sum: 1 },
          totalPlayers: { $sum: '$playersCount' },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          notCompletedCount: 1,
          totalPlayers: 1,
        },
      },
      { $sort: { notCompletedCount: -1, category: 1 } },
    ]);

    // Map onto all defined categories so the UI can show every ground cleanly
    const byCategoryMap = new Map(aggregated.map((item) => [item.category, item]));
    const breakdown = BOOKING_CATEGORIES.map((category) => ({
      category,
      notCompletedCount: byCategoryMap.get(category)?.notCompletedCount || 0,
      totalPlayers: byCategoryMap.get(category)?.totalPlayers || 0,
    }));

    const totalNotCompleted = breakdown.reduce((sum, item) => sum + item.notCompletedCount, 0);

    res.status(200).json({
      success: true,
      totalNotCompleted,
      data: breakdown,
      rawAggregation: aggregated,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createBooking,
  getBookings,
  getBookingById,
  updateBooking,
  advanceBookingStatus,
  deleteBooking,
  getIncompleteStatsByCategory,
};
