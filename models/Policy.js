const mongoose = require('mongoose');

const policySchema = new mongoose.Schema({
  policy_number: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  policy_start_date: {
    type: Date,
    required: true
  },
  policy_end_date: {
    type: Date,
    required: true
  },
  policy_mode: {
    type: Number
  },
  premium_amount: {
    type: Number
  },
  premium_amount_written: {
    type: Number
  },
  policy_type: {
    type: String,
    trim: true
  },
  csr: {
    type: String,
    trim: true
  },
  agent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Agent'
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  account: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account'
  },
  lob: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LOB'
  },
  carrier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Carrier'
  },
  hasActive_ClientPolicy: {
    type: Boolean,
    default: false
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient searching
policySchema.index({ policy_number: 1 });
policySchema.index({ user: 1 });

module.exports = mongoose.model('Policy', policySchema);