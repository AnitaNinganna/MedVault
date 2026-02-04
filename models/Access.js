const mongoose = require('mongoose');

const accessSchema = new mongoose.Schema({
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
  hospital: {
    type: String,
    required: true,
    trim: true
  },
  grantee: {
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
  createdAt: {
    type: Date,
    default: Date.now
  },
  createdBy: {
    type: String,
    default: 'manual'
  },
  expiresAt: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'revoked'],
    default: 'active'
  },
  revoked: {
    type: Boolean,
    default: false
  },
  revokedAt: Date,
  revokedReason: String
});

// Index for faster queries
accessSchema.index({ patient: 1, status: 1 });
accessSchema.index({ hospital: 1, status: 1 });
accessSchema.index({ expiresAt: 1 });

module.exports = mongoose.model('Access', accessSchema);
