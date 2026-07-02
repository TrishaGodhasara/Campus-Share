const User = require('../models/User');
const Booking = require('../models/Booking');
const { leaderboardAdd } = require('../redis/redisConfig');

/**
 * trustScore = (onTimeReturns * 0.4) + (equipmentCondition * 0.4) + (responsiveness * 0.2)
 * Each component normalized to a 0-100 scale.
 */
async function calculateTrustScore(userId) {
  const bookings = await Booking.find({
    borrower: userId,
    status: { $in: ['returned', 'completed', 'overdue'] }
  });

  if (bookings.length === 0) return 50; // default baseline

  const onTimeCount = bookings.filter((b) => b.returnedOnTime).length;
  const onTimeRate = (onTimeCount / bookings.length) * 100;

  const damagedCount = bookings.filter((b) => b.damageReport).length;
  const conditionRate = ((bookings.length - damagedCount) / bookings.length) * 100;

  // Responsiveness approximated via ratio of non-rejected/cancelled requests
  const totalRequests = await Booking.countDocuments({ borrower: userId });
  const responsiveness = totalRequests > 0 ? (bookings.length / totalRequests) * 100 : 100;

  const score = (onTimeRate * 0.4) + (conditionRate * 0.4) + (responsiveness * 0.2);
  return Math.max(0, Math.min(100, Math.round(score)));
}

async function updateTrustScore(userId, { damaged = false } = {}) {
  let score = await calculateTrustScore(userId);
  if (damaged) score = Math.max(0, score - 10);

  await User.findByIdAndUpdate(userId, { trustScore: score });
  await leaderboardAdd(userId, score);

  return score;
}

module.exports = { calculateTrustScore, updateTrustScore };
