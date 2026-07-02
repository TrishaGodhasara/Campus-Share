const mongoose = require('mongoose');
const { Schema } = mongoose;

const notificationSchema = new Schema({
  recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: [
      'booking-request', 'booking-approved', 'booking-rejected',
      'item-returned', 'item-overdue', 'queue-position-updated',
      'item-available', 'message', 'damage-report', 'rating-received'
    ],
    required: true
  },
  message: { type: String, required: true },
  data: { type: Schema.Types.Mixed },
  read: { type: Boolean, default: false },
  relatedEquipment: { type: Schema.Types.ObjectId, ref: 'Equipment', default: null },
  relatedBooking: { type: Schema.Types.ObjectId, ref: 'Booking', default: null }
}, { timestamps: true });

notificationSchema.index({ recipient: 1, read: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
