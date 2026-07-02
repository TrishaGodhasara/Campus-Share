const DamageReport = require('../models/DamageReport');
const Booking = require('../models/Booking');
const Equipment = require('../models/Equipment');
const { updateTrustScore } = require('../utils/trustScore');
const { createNotification } = require('../socket/examSocket');

exports.fileReport = async (req, res, next) => {
  try {
    const { booking, equipment, description, photos, estimatedCost } = req.body;

    const report = await DamageReport.create({
      booking, equipment, reportedBy: req.user._id, description, photos, estimatedCost
    });

    await Booking.findByIdAndUpdate(booking, { damageReport: report._id });
    await Equipment.findByIdAndUpdate(equipment, {
      $push: { damageHistory: { report: report._id } },
      currentStatus: 'maintenance'
    });

    const bookingDoc = await Booking.findById(booking);
    const recipient = req.user._id.toString() === bookingDoc.owner.toString()
      ? bookingDoc.borrower
      : bookingDoc.owner;

    await createNotification(req.io, {
      recipient,
      type: 'damage-report',
      message: 'A damage report has been filed',
      relatedEquipment: equipment,
      relatedBooking: booking
    });

    res.status(201).json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
};

exports.getReport = async (req, res, next) => {
  try {
    const report = await DamageReport.findById(req.params.id)
      .populate('reportedBy', 'name')
      .populate('equipment', 'name')
      .populate('booking');

    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    res.json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
};

exports.respondToReport = async (req, res, next) => {
  try {
    const { message } = req.body;
    const report = await DamageReport.findByIdAndUpdate(
      req.params.id,
      { $push: { responses: { respondedBy: req.user._id, message } } },
      { new: true }
    );
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    res.json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
};

exports.resolveReport = async (req, res, next) => {
  try {
    const { resolution } = req.body;
    const report = await DamageReport.findByIdAndUpdate(
      req.params.id,
      { resolution },
      { new: true }
    );
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    if (resolution === 'approved') {
      const booking = await Booking.findById(report.booking);
      if (booking) await updateTrustScore(booking.borrower, { damaged: true });
    }

    res.json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
};
