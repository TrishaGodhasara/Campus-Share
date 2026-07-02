const mongoose = require('mongoose');
const { Schema } = mongoose;

const responseSchema = new Schema({
  respondedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  message: { type: String },
  createdAt: { type: Date, default: Date.now }
}, { _id: false });

const damageReportSchema = new Schema({
  booking: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
  equipment: { type: Schema.Types.ObjectId, ref: 'Equipment', required: true },
  reportedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, required: true },
  photos: [{ type: String }],
  estimatedCost: { type: Number, default: 0 },
  resolution: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  responses: [responseSchema]
}, { timestamps: true });

damageReportSchema.index({ booking: 1 });
damageReportSchema.index({ equipment: 1 });
damageReportSchema.index({ resolution: 1 });

module.exports = mongoose.model('DamageReport', damageReportSchema);
