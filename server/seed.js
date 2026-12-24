require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const { Booking } = require('./models/Booking');

function daysFromNow(offsetDays) {
  const d = new Date();
  d.setHours(16, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return d;
}

async function seed() {
  await connectDB();

  await Booking.deleteMany({});
  await User.deleteMany({});

  const [admin, arhum, ayesha] = await User.create([
    {
      name: 'Khair ul Wara',
      email: 'admin@grounds.edu',
      password: 'password123',
      role: 'admin',
    },
    {
      name: 'Arhum Fareed',
      email: 'arhum.fareed@grounds.edu',
      password: 'password123',
      role: 'user',
    },
    {
      name: 'Ayesha Raza',
      email: 'ayesha@grounds.edu',
      password: 'password123',
      role: 'user',
    },
  ]);

  await Booking.create([
    {
      userId: arhum._id,
      userName: arhum.name,
      title: 'CS vs AI Department T20 Friendly',
      category: 'Cricket',
      playersCount: 22,
      date: daysFromNow(2),
      status: 'Confirmed',
    },
    {
      userId: arhum._id,
      userName: arhum.name,
      title: 'Evening 7-a-Side Turf Scrimmage',
      category: 'Football',
      playersCount: 14,
      date: daysFromNow(1),
      status: 'Pending',
    },
    {
      userId: ayesha._id,
      userName: ayesha.name,
      title: 'Varsity Singles Practice Ladder',
      category: 'Tennis',
      playersCount: 4,
      date: daysFromNow(3),
      status: 'Verified',
    },
    {
      userId: ayesha._id,
      userName: ayesha.name,
      title: 'Women\'s Inter-Batch Doubles Cup',
      category: 'Badminton',
      playersCount: 8,
      date: daysFromNow(4),
      status: 'Pending',
    },
    {
      userId: arhum._id,
      userName: arhum.name,
      title: '3v3 Half-Court Conditioning Drill',
      category: 'Basketball',
      playersCount: 10,
      date: daysFromNow(-2),
      status: 'Completed',
    },
    {
      userId: ayesha._id,
      userName: ayesha.name,
      title: 'Weekend Tape-Ball Knockouts',
      category: 'Cricket',
      playersCount: 18,
      date: daysFromNow(5),
      status: 'Verified',
    },
    {
      userId: arhum._id,
      userName: arhum.name,
      title: 'Freshmen Welcome Futsal Qualifier',
      category: 'Football',
      playersCount: 12,
      date: daysFromNow(6),
      status: 'Confirmed',
    },
  ]);

  console.log('[SEED] Database seeded successfully!');
  console.log('  Admin  -> Khair ul Wara (admin@grounds.edu / password123)');
  console.log('  Player -> Arhum Fareed (arhum.fareed@grounds.edu / password123)');
  console.log('  Player -> Ayesha Raza (ayesha@grounds.edu / password123)');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('[SEED] Failed:', err);
  process.exit(1);
});
