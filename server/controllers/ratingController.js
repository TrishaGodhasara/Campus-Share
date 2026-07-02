const Rating = require('../models/Rating');
const User = require('../models/User');
const { updateTrustScore } = require('../utils/trustScore');

exports.submitRating = async (req, res, next) => {
  try {
    const { booking, ratee, category, score, comment } = req.body;

    const existing = await Rating.findOne({ booking, category });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Rating already submitted for this booking' });
    }

    const rating = await Rating.create({
      rater: req.user._id, ratee, booking, category, score, comment
    });

    const field = category === 'borrower' ? 'borrowerRating' : 'ownerRating';
    const allRatings = await Rating.find({ ratee, category });
    const avg = allRatings.reduce((sum, r) => sum + r.score, 0) / allRatings.length;

    await User.findByIdAndUpdate(ratee, { [field]: avg.toFixed(2) });
    await updateTrustScore(ratee);

    res.status(201).json({ success: true, data: rating });
  } catch (err) {
    next(err);
  }
};

exports.getUserRatings = async (req, res, next) => {
  try {
    const ratings = await Rating.find({ ratee: req.params.userId })
      .populate('rater', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: ratings });
  } catch (err) {
    next(err);
  }
};

exports.getEquipmentRatings = async (req, res, next) => {
  try {
    const Booking = require('../models/Booking');
    const bookings = await Booking.find({ equipment: req.params.id }).select('_id');
    const bookingIds = bookings.map((b) => b._id);

    const ratings = await Rating.find({ booking: { $in: bookingIds } })
      .populate('rater', 'name');

    res.json({ success: true, data: ratings });
  } catch (err) {
    next(err);
  }
};
