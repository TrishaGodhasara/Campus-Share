const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { Schema } = mongoose;

const bankDetailsSchema = new Schema({
  accountHolderName: { type: String },
  accountNumber: { type: String },
  ifscCode: { type: String },
  upiId: { type: String }
}, { _id: false });

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  trustScore: { type: Number, default: 50, min: 0, max: 100 },
  borrowerRating: { type: Number, default: 0, min: 0, max: 5 },
  ownerRating: { type: Number, default: 0, min: 0, max: 5 },
  equipmentOwned: [{ type: Schema.Types.ObjectId, ref: 'Equipment' }],
  borrowingHistory: [{ type: Schema.Types.ObjectId, ref: 'Booking' }],
  badges: [{ type: String }],
  bankDetails: bankDetailsSchema,
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

userSchema.index({ email: 1 });
userSchema.index({ trustScore: -1 });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
