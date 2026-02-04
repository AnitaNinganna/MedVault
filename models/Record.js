const mongoose = require('mongoose');

const recordSchema = new mongoose.Schema({
  patientId: {
    type: String,
    required: true,
    ref: 'User'
  },
  type: {
    type: String,
    enum: ['prescription', 'lab-test', 'imaging', 'diagnosis', 'surgery', 'vaccination', 'consultation', 'other'],
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  hospital: {
    type: String,
    required: true,
    trim: true
  },
  doctor: {
    type: String,
    trim: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  findings: String,
  medications: [String],
  followUp: String,
  encrypted: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
recordSchema.index({ patientId: 1, type: 1 });
recordSchema.index({ patientId: 1, date: -1 });
recordSchema.index({ hospital: 1 });

module.exports = mongoose.model('Record', recordSchema);
