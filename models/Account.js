const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
  account_name: {
    type: String,
    required: true,
    trim: true
  },
  users: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  created_at: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Account', accountSchema);