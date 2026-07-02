const Booking = require('../models/Booking');
const Equipment = require('../models/Equipment');
const { createNotification, equipmentRoom, userRoom } = require('../socket/examSocket');

exports.createBooking = async (req, res, next) => {
  try {
    const { equipment: equipmentId, borrowStartDate, borrowEndDate, notes } = req.body;

    const equipment = await Equipment.findById(equipmentId);
    if (!equipment || equipment.isDeleted) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }
    if (equipment.currentStatus !== 'available') {
      return res.status(400).json({ success: false, message: 'Equipment not available' });
    }
    if (equipment.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot borrow your own equipment' });
    }

    const booking = await Booking.create({
      equipment: equipmentId,
      borrower: req.user._id,
      owner: equipment.owner,
      borrowStartDate,
      borrowEndDate,
      depositAmount: equipment.borrowingRules?.depositRequired || 0,
      notes
    });

    await createNotification(req.io, {
      recipient: equipment.owner,
      type: 'booking-request',
      message: `${req.user.name} requested to borrow ${equipment.name}`,
      relatedEquipment: equipment._id,
      relatedBooking: booking._id
    });

    req.io.to(userRoom(equipment.owner.toString())).emit('booking-request-received', booking);

    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('equipment')
      .populate('borrower', 'name trustScore')
      .populate('owner', 'name trustScore');

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

exports.getUserBookings = async (req, res, next) => {
  try {
    const { role = 'borrower' } = req.query;
    const filter = role === 'owner' ? { owner: req.params.userId } : { borrower: req.params.userId };

    const bookings = await Booking.find(filter)
      .populate('equipment')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: bookings });
  } catch (err) {
    next(err);
  }
};

exports.approveBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('equipment');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    booking.status = 'active';
    await booking.save();

    await Equipment.findByIdAndUpdate(booking.equipment._id, {
      currentStatus: 'in-use',
      currentBorrower: booking.borrower,
      returnDeadline: booking.borrowEndDate
    });

    req.io.to(equipmentRoom(booking.equipment._id.toString())).emit('equipment-status-updated', {
      equipmentId: booking.equipment._id,
      status: 'in-use'
    });
    req.io.to(userRoom(booking.borrower.toString())).emit('booking-approved', booking);

    await createNotification(req.io, {
      recipient: booking.borrower,
      type: 'booking-approved',
      message: `Your request for ${booking.equipment.name} was approved`,
      relatedEquipment: booking.equipment._id,
      relatedBooking: booking._id
    });

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

exports.rejectBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('equipment');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    booking.status = 'rejected';
    await booking.save();

    req.io.to(userRoom(booking.borrower.toString())).emit('booking-rejected', booking);

    await createNotification(req.io, {
      recipient: booking.borrower,
      type: 'booking-rejected',
      message: `Your request for ${booking.equipment.name} was rejected`,
      relatedEquipment: booking.equipment._id,
      relatedBooking: booking._id
    });

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

exports.returnEquipment = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('equipment');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    booking.status = 'returned';
    booking.returnedOnTime = new Date() <= booking.borrowEndDate;
    await booking.save();

    await Equipment.findByIdAndUpdate(booking.equipment._id, {
      currentStatus: 'available',
      currentBorrower: null,
      returnDeadline: null
    });

    req.io.to(equipmentRoom(booking.equipment._id.toString())).emit('item-returned', booking);
    req.io.to(equipmentRoom(booking.equipment._id.toString())).emit('item-available', {
      equipmentId: booking.equipment._id
    });

    await createNotification(req.io, {
      recipient: booking.owner,
      type: 'item-returned',
      message: `${booking.equipment.name} has been returned`,
      relatedEquipment: booking.equipment._id,
      relatedBooking: booking._id
    });

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

exports.checkIn = async (req, res, next) => {
  try {
    const photoUrls = (req.files || []).map((f) => `/uploads/${f.originalname}`);
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { $push: { checkInPhotos: { $each: photoUrls } } },
      { new: true }
    );
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

exports.checkOut = async (req, res, next) => {
  try {
    const photoUrls = (req.files || []).map((f) => `/uploads/${f.originalname}`);
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { $push: { checkOutPhotos: { $each: photoUrls } } },
      { new: true }
    );
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (
      booking.borrower.toString() !== req.user._id.toString() &&
      booking.owner.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json({ success: true, message: 'Booking cancelled' });
  } catch (err) {
    next(err);
  }
};
