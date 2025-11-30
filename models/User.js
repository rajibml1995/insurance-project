const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firstname: {
    type: String,
    required: true,
    trim: true
  },
  dob: {
    type: Date,
    required: true
  },
  address: {
    type: String,
    trim: true
  },
  phone: {
    type: String,
    trim: true
  },
  state: {
    type: String,
    trim: true
  },
  zip: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    trim: true
  },
  gender: {
    type: String,
    trim: true
  },
  userType: {
    type: String,
    trim: true
  },
  city: {
    type: String,
    trim: true
  },
  account_type: {
    type: String,
    trim: true
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

// Compound index for efficient searching
userSchema.index({ firstname: 1, dob: 1 });

module.exports = mongoose.model('User', userSchema);