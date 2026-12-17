const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['wifi', 'lab', 'canteen', 'other'],
      default: 'other',
    },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'solved'],
      default: 'pending',
    },
    raisedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Complaint', complaintSchema);