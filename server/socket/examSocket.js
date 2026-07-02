const jwt = require('jsonwebtoken');
const Booking = require('../models/Booking');
const Equipment = require('../models/Equipment');
const Notification = require('../models/Notification');
const Queue = require('../models/Queue');

function equipmentRoom(equipmentId) {
  return `equipment:${equipmentId}`;
}

function userRoom(userId) {
  return `user:${userId}`;
}

async function createNotification(io, { recipient, type, message, data, relatedEquipment, relatedBooking }) {
  const notification = await Notification.create({
    recipient, type, message, data, relatedEquipment, relatedBooking
  });
  io.to(userRoom(recipient)).emit('notification', notification);
  return notification;
}

module.exports = function registerSocketHandlers(io) {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication required'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(userRoom(socket.userId));
    console.log(`Socket connected: user ${socket.userId}`);

    // ---- Equipment room subscriptions ----
    socket.on('subscribe-equipment', (equipmentId) => {
      socket.join(equipmentRoom(equipmentId));
    });

    socket.on('unsubscribe-equipment', (equipmentId) => {
      socket.leave(equipmentRoom(equipmentId));
    });

    // ---- Borrow request flow ----
    socket.on('request-borrow', async ({ equipmentId, bookingId }) => {
      try {
        const booking = await Booking.findById(bookingId).populate('equipment borrower');
        if (!booking) return;

        io.to(userRoom(booking.owner.toString())).emit('booking-request-received', booking);
        await createNotification(io, {
          recipient: booking.owner,
          type: 'booking-request',
          message: `${booking.borrower.name} requested to borrow ${booking.equipment.name}`,
          relatedEquipment: booking.equipment._id,
          relatedBooking: booking._id
        });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('approve-request', async ({ bookingId }) => {
      try {
        const booking = await Booking.findByIdAndUpdate(
          bookingId,
          { status: 'active' },
          { new: true }
        ).populate('equipment borrower');

        await Equipment.findByIdAndUpdate(booking.equipment._id, {
          currentStatus: 'in-use',
          currentBorrower: booking.borrower._id,
          returnDeadline: booking.borrowEndDate
        });

        io.to(equipmentRoom(booking.equipment._id.toString())).emit('equipment-status-updated', {
          equipmentId: booking.equipment._id,
          status: 'in-use'
        });
        io.to(userRoom(booking.borrower._id.toString())).emit('booking-approved', booking);

        await createNotification(io, {
          recipient: booking.borrower._id,
          type: 'booking-approved',
          message: `Your request for ${booking.equipment.name} was approved`,
          relatedEquipment: booking.equipment._id,
          relatedBooking: booking._id
        });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('reject-request', async ({ bookingId }) => {
      try {
        const booking = await Booking.findByIdAndUpdate(
          bookingId,
          { status: 'rejected' },
          { new: true }
        ).populate('equipment borrower');

        io.to(userRoom(booking.borrower._id.toString())).emit('booking-rejected', booking);

        await createNotification(io, {
          recipient: booking.borrower._id,
          type: 'booking-rejected',
          message: `Your request for ${booking.equipment.name} was rejected`,
          relatedEquipment: booking.equipment._id,
          relatedBooking: booking._id
        });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('return-equipment', async ({ bookingId }) => {
      try {
        const booking = await Booking.findByIdAndUpdate(
          bookingId,
          { status: 'returned', returnedOnTime: new Date() <= booking?.borrowEndDate },
          { new: true }
        ).populate('equipment owner');

        await Equipment.findByIdAndUpdate(booking.equipment._id, {
          currentStatus: 'available',
          currentBorrower: null,
          returnDeadline: null
        });

        io.to(equipmentRoom(booking.equipment._id.toString())).emit('item-returned', booking);
        io.to(equipmentRoom(booking.equipment._id.toString())).emit('item-available', {
          equipmentId: booking.equipment._id
        });

        await createNotification(io, {
          recipient: booking.owner._id,
          type: 'item-returned',
          message: `${booking.equipment.name} has been returned`,
          relatedEquipment: booking.equipment._id,
          relatedBooking: booking._id
        });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    // ---- Chat ----
    socket.on('send-message', ({ bookingId, message, recipientId }) => {
      const payload = { bookingId, senderId: socket.userId, message, timestamp: new Date() };
      io.to(userRoom(recipientId)).emit('message-received', payload);
      socket.emit('message-received', payload);
    });

    socket.on('typing', ({ bookingId, recipientId, isTyping }) => {
      io.to(userRoom(recipientId)).emit('typing', { bookingId, userId: socket.userId, isTyping });
    });

    // ---- Queue ----
    socket.on('join-queue', async ({ equipmentId }) => {
      try {
        let queue = await Queue.findOne({ equipment: equipmentId });
        if (!queue) queue = await Queue.create({ equipment: equipmentId, users: [] });

        if (!queue.users.some((u) => u.user.toString() === socket.userId)) {
          queue.users.push({ user: socket.userId, priorityScore: 0 });
          await queue.save();
        }

        io.to(equipmentRoom(equipmentId)).emit('queue-position-updated', {
          equipmentId,
          queueLength: queue.users.length
        });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('leave-queue', async ({ equipmentId }) => {
      try {
        const queue = await Queue.findOneAndUpdate(
          { equipment: equipmentId },
          { $pull: { users: { user: socket.userId } } },
          { new: true }
        );
        io.to(equipmentRoom(equipmentId)).emit('queue-position-updated', {
          equipmentId,
          queueLength: queue?.users.length || 0
        });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    // ---- Notifications ----
    socket.on('mark-read', async ({ notificationId }) => {
      try {
        await Notification.findByIdAndUpdate(notificationId, { read: true });
        socket.emit('notification-read', { notificationId });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: user ${socket.userId}`);
    });
  });
};

module.exports.createNotification = createNotification;
module.exports.equipmentRoom = equipmentRoom;
module.exports.userRoom = userRoom;
