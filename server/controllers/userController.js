const User = require('../models/User');
const Booking = require('../models/Booking');
const { leaderboardRank } = require('../redis/redisConfig');

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId)
      .populate('equipmentOwned', 'name category currentStatus');

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.json({ success: true, data: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    if (req.params.userId !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const user = await User.findByIdAndUpdate(req.params.userId, req.body, { new: true });
    res.json({ success: true, data: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
};

exports.getTrustScore = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId).select('trustScore');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const rank = await leaderboardRank(req.params.userId);
    res.json({ success: true, trustScore: user.trustScore, rank });
  } catch (err) {
    next(err);
  }
};

exports.getHistory = async (req, res, next) => {
  try {
    if (req.params.userId !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const borrowed = await Booking.find({ borrower: req.params.userId }).populate('equipment');
    const lent = await Booking.find({ owner: req.params.userId }).populate('equipment');

    res.json({ success: true, data: { borrowed, lent } });
  } catch (err) {
    next(err);
  }
};
