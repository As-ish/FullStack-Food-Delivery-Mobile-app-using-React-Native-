const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
  {
    label: { type: String, enum: ['Home', 'Work', 'Other'], default: 'Home' },
    houseNo: { type: String, default: '', trim: true },
    street: { type: String, default: '', trim: true },
    landmark: { type: String, default: '', trim: true },
    city: { type: String, default: '', trim: true },
    state: { type: String, default: '', trim: true },
    pincode: { type: String, default: '', trim: true },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, default: '', trim: true },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
    },
    phone: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    passwordHash: { type: String, required: true },
    gender: { type: String, default: '', trim: true },
    dob: { type: String, default: '', trim: true },
    address: { type: addressSchema, default: () => ({}) },
  },
  { timestamps: true },
);

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    name: this.name || '',
    email: this.email || '',
    phone: this.phone || '',
    gender: this.gender || '',
    dob: this.dob || '',
    address: {
      label: this.address?.label || 'Home',
      houseNo: this.address?.houseNo || '',
      street: this.address?.street || '',
      landmark: this.address?.landmark || '',
      city: this.address?.city || '',
      state: this.address?.state || '',
      pincode: this.address?.pincode || '',
    },
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

module.exports = mongoose.model('User', userSchema);
