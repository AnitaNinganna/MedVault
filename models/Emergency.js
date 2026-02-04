const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema({
  patient: {
    type: String,
    required: true,
    ref: 'User'
  },
  reason: {
    type: String,
    required: true,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'deactivated'],
    default: 'active'
  },
  deactivatedAt: Date,
  deactivatedBy: String,
  accessGrantedTo: [{
    type: String,
    trim: true
  }],
  notes: String
});

// Index for faster queries
emergencySchema.index({ patient: 1, status: 1 });
emergencySchema.index({ expiresAt: 1 });

module.exports = mongoose.model('Emergency', emergencySchema);
