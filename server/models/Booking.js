const mongoose = require('mongoose');
const { Schema } = mongoose;

const bookingSchema = new Schema({
  equipment: { type: Schema.Types.ObjectId, ref: 'Equipment', required: true },
  borrower: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  borrowStartDate: { type: Date, required: true },
  borrowEndDate: { type: Date, required: true },
  status: {
    type: String,
    enum: ['pending', 'active', 'returned', 'overdue', 'completed', 'rejected', 'cancelled'],
    default: 'pending'
  },
  depositAmount: { type: Number, default: 0 },
  depositStatus: {
    type: String,
    enum: ['none', 'held', 'refunded', 'forfeited'],
    default: 'none'
  },
  checkInPhotos: [{ type: String }],
  checkOutPhotos: [{ type: String }],
  damageReport: { type: Schema.Types.ObjectId, ref: 'DamageReport', default: null },
  returnedOnTime: { type: Boolean, default: null },
  borrowerRating: { type: Schema.Types.ObjectId, ref: 'Rating', default: null },
  ownerRating: { type: Schema.Types.ObjectId, ref: 'Rating', default: null },
  notes: { type: String }
}, { timestamps: true });

bookingSchema.index({ equipment: 1, status: 1 });
bookingSchema.index({ borrower: 1 });
bookingSchema.index({ owner: 1 });
bookingSchema.index({ status: 1, borrowEndDate: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
