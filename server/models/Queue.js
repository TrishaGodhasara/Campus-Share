const mongoose = require('mongoose');
const { Schema } = mongoose;

const queueEntrySchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  priorityScore: { type: Number, default: 0 },
  joinedAt: { type: Date, default: Date.now }
}, { _id: false });

const queueSchema = new Schema({
  equipment: { type: Schema.Types.ObjectId, ref: 'Equipment', required: true, unique: true },
  users: [queueEntrySchema]
}, { timestamps: true });

queueSchema.index({ equipment: 1 });

module.exports = mongoose.model('Queue', queueSchema);
