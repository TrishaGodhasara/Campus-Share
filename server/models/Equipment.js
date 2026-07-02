const mongoose = require('mongoose');
const { Schema } = mongoose;

const borrowingRulesSchema = new Schema({
  maxDays: { type: Number, default: 7 },
  depositRequired: { type: Number, default: 0 }
}, { _id: false });

const damageEntrySchema = new Schema({
  report: { type: Schema.Types.ObjectId, ref: 'DamageReport' },
  date: { type: Date, default: Date.now }
}, { _id: false });

const equipmentSchema = new Schema({
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    required: true,
    enum: ['electronics', 'sports', 'tools', 'books', 'musical', 'camera', 'other']
  },
  description: { type: String, required: true },
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  specifications: { type: Map, of: String },
  photos: [{ type: String }],
  currentStatus: {
    type: String,
    enum: ['available', 'in-use', 'maintenance'],
    default: 'available'
  },
  currentBorrower: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  returnDeadline: { type: Date, default: null },
  borrowingRules: { type: borrowingRulesSchema, default: () => ({}) },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  borrowingHistory: [{ type: Schema.Types.ObjectId, ref: 'Booking' }],
  damageHistory: [damageEntrySchema],
  location: { type: String },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

equipmentSchema.index({ name: 'text', description: 'text' });
equipmentSchema.index({ category: 1 });
equipmentSchema.index({ currentStatus: 1 });
equipmentSchema.index({ owner: 1 });

module.exports = mongoose.model('Equipment', equipmentSchema);
