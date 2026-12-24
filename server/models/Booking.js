const mongoose = require('mongoose');

const BOOKING_CATEGORIES = [
  'Cricket',
  'Football',
  'Basketball',
  'Tennis',
  'Badminton',
];

const BOOKING_STATUSES = [
  'Pending',
  'Verified',
  'Confirmed',
  'Completed',
];

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    userName: {
      type: String,
      required: [true, 'User name is required'],
      trim: true,
      minlength: [2, 'User name must be at least 2 characters'],
      maxlength: [80, 'User name cannot exceed 80 characters'],
    },
    title: {
      type: String,
      required: [true, 'Booking title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    category: {
      type: String,
      required: [true, 'Sport category is required'],
      enum: {
        values: BOOKING_CATEGORIES,
        message: `Category must be one of: ${BOOKING_CATEGORIES.join(', ')}`,
      },
    },
    playersCount: {
      type: Number,
      required: [true, 'Number of players is required'],
      min: [2, 'At least 2 players are required'],
      max: [40, 'Players count cannot exceed 40'],
      validate: {
        validator: Number.isInteger,
        message: 'Players count must be a whole number',
      },
    },
    date: {
      type: Date,
      required: [true, 'Booking date is required'],
    },
    status: {
      type: String,
      enum: {
        values: BOOKING_STATUSES,
        message: `Status must be one of: ${BOOKING_STATUSES.join(', ')}`,
      },
      default: 'Pending',
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret.__v;
        return ret;
      },
    },
  }
);

function getNextStatus(currentStatus) {
  const index = BOOKING_STATUSES.indexOf(currentStatus);
  if (index === -1 || index === BOOKING_STATUSES.length - 1) {
    return null;
  }
  return BOOKING_STATUSES[index + 1];
}

function isValidStatusTransition(currentStatus, targetStatus) {
  const currentIndex = BOOKING_STATUSES.indexOf(currentStatus);
  const targetIndex = BOOKING_STATUSES.indexOf(targetStatus);
  if (currentIndex === -1 || targetIndex === -1) return false;
  return targetIndex >= currentIndex;
}

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = {
  Booking,
  BOOKING_CATEGORIES,
  BOOKING_STATUSES,
  getNextStatus,
  isValidStatusTransition,
};
