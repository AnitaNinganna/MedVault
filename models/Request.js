const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  id: {
    type: String,
    unique: true,
    sparse: true
  },
  patient: {
    type: String,
    required: true,
    ref: 'User'
  },
  requester: {
    type: String,
    required: true,
    trim: true
  },
  requesterHospital: {
    type: String,
    required: true,
    trim: true
  },
  recordTypes: [{
    type: String,
    enum: ['prescription', 'lab-test', 'imaging', 'diagnosis', 'surgery', 'vaccination', 'consultation', 'other'],
    required: true
  }],
  purpose: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'expired'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  respondedAt: Date,
  respondedBy: String,
  expiresAt: {
    type: Date,
    required: true
  },
  notes: String
});

// Index for faster queries
requestSchema.index({ patient: 1, status: 1 });
requestSchema.index({ requester: 1, status: 1 });
requestSchema.index({ expiresAt: 1 });

module.exports = mongoose.model('Request', requestSchema);
