const mongoose = require('mongoose');
const { Schema } = mongoose;

const ratingSchema = new Schema({
  rater: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  ratee: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  booking: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
  category: { type: String, enum: ['borrower', 'owner'], required: true },
  score: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String, trim: true, maxlength: 500 }
}, { timestamps: true });

ratingSchema.index({ ratee: 1, category: 1 });
ratingSchema.index({ booking: 1, category: 1 }, { unique: true });

module.exports = mongoose.model('Rating', ratingSchema);
